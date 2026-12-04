// alpha <beeld>
//   print 1 als het beeld echt doorzichtige pixels heeft, anders 0.
//   (Screenshots van macOS hebben altijd een alfakanaal, ook als alles ondoorzichtig is.)
// alpha <beeld> --flatten <uit.jpg> <maxSide>
//   zet het beeld op wit (zoals de achtergrond van de site) en bewaart het als jpg, nooit groter dan het origineel.
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

let a = CommandLine.arguments
guard a.count >= 2, let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil),
      let img = CGImageSourceCreateImageAtIndex(src, 0, nil) else { print(0); exit(a.count > 2 ? 1 : 0) }

if a.count >= 5, a[2] == "--flatten" {
  let maxSide = Double(a[4]) ?? 1600
  let s = min(1.0, maxSide / Double(max(img.width, img.height)))
  let w = max(1, Int(Double(img.width) * s)), h = max(1, Int(Double(img.height) * s))
  guard let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0,
                            space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) else { exit(1) }
  ctx.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1))
  ctx.fill(CGRect(x: 0, y: 0, width: w, height: h))
  ctx.interpolationQuality = .high
  ctx.draw(img, in: CGRect(x: 0, y: 0, width: w, height: h))
  guard let out = ctx.makeImage(),
        let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[3]) as CFURL, UTType.jpeg.identifier as CFString, 1, nil) else { exit(1) }
  CGImageDestinationAddImage(dest, out, [kCGImageDestinationLossyCompressionQuality: 0.82] as CFDictionary)
  exit(CGImageDestinationFinalize(dest) ? 0 : 1)
}

switch img.alphaInfo {
case .none, .noneSkipFirst, .noneSkipLast: print(0); exit(0)
default: break
}
// verkleind controleren is snel genoeg en mist alleen piepkleine doorzichtige stukjes
let w = min(img.width, 800), h = max(1, Int(Double(img.height) * Double(w) / Double(img.width)))
var px = [UInt8](repeating: 0, count: w * h * 4)
let ctx = CGContext(data: &px, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
                    space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
ctx.draw(img, in: CGRect(x: 0, y: 0, width: w, height: h))
var i = 3
while i < px.count {
  if px[i] < 250 { print(1); exit(0) }
  i += 4
}
print(0)
