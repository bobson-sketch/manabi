import AppKit
// アプリのアイコン。地の色に白い札、その上に文字。maskable は縁を切られても欠けないよう小さく描く
let A: [(String, String, UInt32, UInt32, CGFloat)] = [("romaji", "shi", 0x58b6ee, 0x14284b, 0.27), ("okane", "¥", 0xf4735e, 0x3a1714, 0.5), ("tashihiki", "+−", 0xff9db0, 0x42142c, 0.36), ("bunshodai", "文", 0x5a6fd8, 0x1a2150, 0.44), ("chizukigo", "〒", 0x8ccb6e, 0x1c3320, 0.44), ("todofuken", "", 0x1f8fb8, 0x10313d, 0.3), ("kotoba", "", 0x7d52bd, 0x2a1838, 0.3), ("stamp", "", 0xe8503f, 0x43150f, 0.3), ("robot", "", 0x2f3c7a, 0x1b2450, 0.27), ("dotchi", "VS", 0x2cc3b5, 0x0f3236, 0.34), (".", "まなび", 0xffc94d, 0x3b2a06, 0.19)]
func col(_ h: UInt32) -> NSColor { NSColor(red: CGFloat(h >> 16 & 255)/255, green: CGFloat(h >> 8 & 255)/255, blue: CGFloat(h & 255)/255, alpha: 1) }
for (dir, t, bg, ink, fs) in A { for (px, name, k) in [(180, "icon-180", 1.0), (192, "icon-192", 1.0), (512, "icon-512", 1.0), (192, "icon-maskable-192", 0.8), (512, "icon-maskable-512", 0.8)] as [(Int, String, CGFloat)] {
  let r = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: px, pixelsHigh: px, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: r); let s = CGFloat(px); col(bg).setFill(); NSRect(x: 0, y: 0, width: s, height: s).fill()
  let w = s * 0.72 * k, c = NSRect(x: (s-w)/2, y: (s-w)/2, width: w, height: w)
  NSColor(white: 0, alpha: 0.16).setFill(); NSBezierPath(roundedRect: c.offsetBy(dx: 0, dy: -s*0.025), xRadius: w*0.2, yRadius: w*0.2).fill(); NSColor.white.setFill(); NSBezierPath(roundedRect: c, xRadius: w*0.2, yRadius: w*0.2).fill()
  let a = NSAttributedString(string: t, attributes: [.font: NSFont(name: "HiraMaruProN-W4", size: s*fs*k)!, .foregroundColor: col(ink), .strokeWidth: -6, .strokeColor: col(ink)]), z = a.size()
  if let im = NSImage(contentsOfFile: "\(dir)/icon.svg") { im.draw(in: c.insetBy(dx: w*0.07, dy: w*0.07)) } else { a.draw(at: NSPoint(x: s/2 - z.width/2, y: s/2 - z.height/2)) }; NSGraphicsContext.current?.flushGraphics(); try! r.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "\(dir)/\(name).png")) } }
