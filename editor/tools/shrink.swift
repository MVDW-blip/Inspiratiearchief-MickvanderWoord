// Verkleint een video naar H.264 mp4 (langste zijde max 1280, ±2 Mbps) en laat het geluid weg.
// Gebruik: shrink <in> <out.mp4> [maxSide] [bitrate]
import AVFoundation
import Foundation

let a = CommandLine.arguments
guard a.count >= 3 else { print("gebruik: shrink <in> <out.mp4> [maxSide] [bitrate]"); exit(2) }
let inURL = URL(fileURLWithPath: a[1]), outURL = URL(fileURLWithPath: a[2])
let maxSide = a.count > 3 ? Double(a[3]) ?? 1280 : 1280
let bitrate = a.count > 4 ? Int(a[4]) ?? 2_000_000 : 2_000_000
try? FileManager.default.removeItem(at: outURL)
let asset = AVURLAsset(url: inURL)
let sem = DispatchSemaphore(value: 0)
var code: Int32 = 0

Task {
  do {
    guard let track = try await asset.loadTracks(withMediaType: .video).first else {
      print("geen videospoor"); code = 1; sem.signal(); return
    }
    let size = try await track.load(.naturalSize), tf = try await track.load(.preferredTransform)
    let fps = try await track.load(.nominalFrameRate)
    let s = min(1.0, maxSide / Double(max(size.width, size.height)))
    var w = Int(Double(size.width) * s), h = Int(Double(size.height) * s)
    w -= w % 2; h -= h % 2
    let reader = try AVAssetReader(asset: asset)
    let ro = AVAssetReaderTrackOutput(track: track, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
    reader.add(ro)
    let writer = try AVAssetWriter(outputURL: outURL, fileType: .mp4)
    let wi = AVAssetWriterInput(mediaType: .video, outputSettings: [
      AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: w, AVVideoHeightKey: h,
      AVVideoScalingModeKey: AVVideoScalingModeResizeAspect,
      AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: bitrate, AVVideoExpectedSourceFrameRateKey: fps > 0 ? fps : 30],
    ])
    wi.transform = tf
    wi.expectsMediaDataInRealTime = false
    writer.add(wi)
    writer.shouldOptimizeForNetworkUse = true
    guard reader.startReading(), writer.startWriting() else {
      print("kan niet lezen/schrijven", reader.error ?? writer.error ?? ""); code = 1; sem.signal(); return
    }
    writer.startSession(atSourceTime: .zero)
    let q = DispatchQueue(label: "w")
    wi.requestMediaDataWhenReady(on: q) {
      _ = reader  // reader moet blijven bestaan tot het einde
      while wi.isReadyForMoreMediaData {
        if let sb = ro.copyNextSampleBuffer() {
          wi.append(sb)
        } else {
          wi.markAsFinished()
          writer.finishWriting {
            if writer.status != .completed { print("mislukt", writer.error ?? ""); code = 1 } else { print("ok", w, h) }
            sem.signal()
          }
          return
        }
      }
    }
  } catch {
    print("fout", error); code = 1; sem.signal()
  }
}
sem.wait()
exit(code)
