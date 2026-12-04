// Zet elke pagina van een pdf om naar <base>-1.jpg, <base>-2.jpg, ... (langste zijde 1600) en print het aantal.
// Gebruik: pdfpages <in.pdf> <base>
import AppKit
import PDFKit

let a = CommandLine.arguments
guard a.count >= 3, let doc = PDFDocument(url: URL(fileURLWithPath: a[1])) else { print("kan pdf niet openen"); exit(1) }
let base = a[2]
for i in 0..<doc.pageCount {
  guard let p = doc.page(at: i) else { continue }
  let r = p.bounds(for: .mediaBox)
  let s = 1600 / max(r.width, r.height)
  let img = p.thumbnail(of: NSSize(width: r.width * s, height: r.height * s), for: .mediaBox)
  guard let tiff = img.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
        let jpg = rep.representation(using: .jpeg, properties: [.compressionFactor: 0.85]) else { exit(1) }
  try? jpg.write(to: URL(fileURLWithPath: "\(base)-\(i + 1).jpg"))
}
print(doc.pageCount)
