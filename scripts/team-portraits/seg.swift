import Foundation
import Vision
import CoreImage
import AppKit

let args = CommandLine.arguments
let url = URL(fileURLWithPath: args[1]); let out = URL(fileURLWithPath: args[2])
guard let ci = CIImage(contentsOf: url, options: [.applyOrientationProperty: true]) else { print("noimg"); exit(1) }
let ctx = CIContext()
let cg = ctx.createCGImage(ci, from: ci.extent)!
let W = CGFloat(cg.width), H = CGFloat(cg.height)
let handler = VNImageRequestHandler(cgImage: cg)
let seg = VNGeneratePersonSegmentationRequest(); seg.qualityLevel = .accurate; seg.outputPixelFormat = kCVPixelFormatType_OneComponent8
let face = VNDetectFaceLandmarksRequest()
try handler.perform([seg, face])
let mask = CIImage(cvPixelBuffer: seg.results!.first!.pixelBuffer)
let scaled = mask.transformed(by: CGAffineTransform(scaleX: W / mask.extent.width, y: H / mask.extent.height))
let mcg = ctx.createCGImage(scaled, from: CGRect(x: 0, y: 0, width: W, height: H))!
let rep = NSBitmapImageRep(cgImage: mcg); try rep.representation(using: .png, properties: [:])!.write(to: out)
var res: [String: Any] = ["w": W, "h": H]
if let f = face.results?.first {
  let b = f.boundingBox // normalized, origin bottom-left
  res["face"] = [b.minX * W, (1 - b.maxY) * H, b.width * W, b.height * H]
  func c(_ r: VNFaceLandmarkRegion2D?) -> [CGFloat]? { guard let r = r else { return nil }
    let p = r.pointsInImage(imageSize: CGSize(width: W, height: H)); let x = p.map { $0.x }.reduce(0, +) / CGFloat(p.count); let y = p.map { $0.y }.reduce(0, +) / CGFloat(p.count); return [x, H - y] }
  res["leye"] = c(f.landmarks?.leftEye); res["reye"] = c(f.landmarks?.rightEye)
}
print(String(data: try JSONSerialization.data(withJSONObject: res), encoding: .utf8)!)
