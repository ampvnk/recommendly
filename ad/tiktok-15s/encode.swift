// PNG frames + audio -> H.264/AAC MP4, using the encoders built into macOS.
// Usage: encode <framesDir> <fps> <audio.m4a> <out.mp4>
import AVFoundation
import CoreGraphics
import ImageIO

let args = CommandLine.arguments
let dir = URL(fileURLWithPath: args[1]), fps = Int32(args[2])!, audioURL = URL(fileURLWithPath: args[3]), outURL = URL(fileURLWithPath: args[4])
let frames = try FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil)
  .filter { $0.lastPathComponent.hasPrefix("f") && $0.pathExtension == "png" }
  .sorted { $0.lastPathComponent < $1.lastPathComponent }
let W = 1080, H = 1920
let silent = outURL.deletingPathExtension().appendingPathExtension("video.mov")
try? FileManager.default.removeItem(at: silent)
try? FileManager.default.removeItem(at: outURL)

let writer = try AVAssetWriter(outputURL: silent, fileType: .mov)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
  AVVideoColorPropertiesKey: [
    AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
    AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
    AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2],
  AVVideoCompressionPropertiesKey: [
    AVVideoAverageBitRateKey: 14_000_000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
    AVVideoExpectedSourceFrameRateKey: fps, AVVideoMaxKeyFrameIntervalKey: fps * 2,
    AVVideoAllowFrameReorderingKey: true] as [String: Any]])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H])
writer.add(input)
writer.startWriting()
writer.startSession(atSourceTime: .zero)
let space = CGColorSpace(name: CGColorSpace.sRGB)!
for (i, url) in frames.enumerated() {
  while !input.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.002) }
  let src = CGImageSourceCreateWithURL(url as CFURL, nil)!, img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
  var pb: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
  CVPixelBufferLockBaseAddress(pb!, [])
  let ctx = CGContext(data: CVPixelBufferGetBaseAddress(pb!), width: W, height: H, bitsPerComponent: 8,
    bytesPerRow: CVPixelBufferGetBytesPerRow(pb!), space: space,
    bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
  ctx.draw(img, in: CGRect(x: 0, y: 0, width: W, height: H))
  CVPixelBufferUnlockBaseAddress(pb!, [])
  adaptor.append(pb!, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: fps))
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
guard writer.status == .completed else { fatalError("writer: \(String(describing: writer.error))") }

let comp = AVMutableComposition()
let va = AVURLAsset(url: silent), aa = AVURLAsset(url: audioURL)
let vt = va.tracks(withMediaType: .video)[0], at = aa.tracks(withMediaType: .audio)[0]
let range = CMTimeRange(start: .zero, duration: va.duration)
try comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!.insertTimeRange(range, of: vt, at: .zero)
try comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid)!
  .insertTimeRange(CMTimeRange(start: .zero, duration: min(aa.duration, va.duration)), of: at, at: .zero)
let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetPassthrough)!
ex.outputURL = outURL; ex.outputFileType = .mp4; ex.shouldOptimizeForNetworkUse = true
ex.exportAsynchronously { done.signal() }
done.wait()
guard ex.status == .completed else { fatalError("export: \(String(describing: ex.error))") }
try? FileManager.default.removeItem(at: silent)
print("wrote", outURL.path, frames.count, "frames")
