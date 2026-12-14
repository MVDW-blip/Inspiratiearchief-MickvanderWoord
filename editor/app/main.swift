// Archief Editor — Mac-app.
// Start editor/server.py op de achtergrond en toont de editor in een eigen venster.
// Bouwen: editor/build.sh
import Cocoa
import WebKit

final class AppDelegate: NSObject, NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate, NSWindowDelegate {
  var window: NSWindow!
  var web: WKWebView!
  var server: Process?
  let stdinPipe = Pipe()
  var output = ""
  var ready = false
  var closing = false
  var serverStarted = Date()

  func applicationDidFinishLaunching(_ note: Notification) {
    buildMenu()
    let cfg = WKWebViewConfiguration()
    cfg.preferences.setValue(true, forKey: "developerExtrasEnabled")
    web = WKWebView(frame: .zero, configuration: cfg)
    web.uiDelegate = self
    web.navigationDelegate = self
    window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1400, height: 900),
                      styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
    window.title = "Archief Editor"
    window.contentView = web
    window.delegate = self
    window.center()
    window.setFrameAutosaveName("ArchiefEditorWindow")
    window.makeKeyAndOrderFront(nil)
    showMessage("Archief Editor start…")
    startServer()
    NSApp.activate(ignoringOtherApps: true)
  }

  // ------------------------------------------------------------ server

  func repoPath() -> String {
    if let p = Bundle.main.path(forResource: "repo-path", ofType: "txt"),
       let s = try? String(contentsOfFile: p, encoding: .utf8) {
      return s.trimmingCharacters(in: .whitespacesAndNewlines)
    }
    return Bundle.main.bundleURL.deletingLastPathComponent().deletingLastPathComponent().path
  }

  func python() -> String? {
    let candidates = [
      "/Library/Frameworks/Python.framework/Versions/Current/bin/python3",
      "/opt/homebrew/bin/python3", "/usr/local/bin/python3", "/usr/bin/python3",
    ]
    return candidates.first { FileManager.default.isExecutableFile(atPath: $0) }
  }

  func startServer() {
    let repo = repoPath()
    let script = repo + "/editor/server.py"
    guard FileManager.default.fileExists(atPath: script) else {
      return showMessage("Kan het archief niet vinden op:<br><code>\(repo)</code><br><br>Is de map verplaatst? Bouw de app dan opnieuw met <code>editor/build.sh</code>.", error: true)
    }
    guard let py = python() else {
      return showMessage("Python 3 is niet gevonden op deze Mac.", error: true)
    }
    let p = Process()
    p.executableURL = URL(fileURLWithPath: py)
    p.arguments = ["-u", script, "--app"]
    p.currentDirectoryURL = URL(fileURLWithPath: repo)
    var env = ProcessInfo.processInfo.environment
    env["PATH"] = "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:" + (env["PATH"] ?? "")
    p.environment = env
    let out = Pipe()
    p.standardOutput = out
    p.standardError = out
    p.standardInput = stdinPipe
    out.fileHandleForReading.readabilityHandler = { [weak self] h in
      let data = h.availableData
      guard !data.isEmpty, let s = String(data: data, encoding: .utf8) else { return }
      DispatchQueue.main.async { self?.gotOutput(s) }
    }
    p.terminationHandler = { [weak self] proc in
      DispatchQueue.main.async {
        // een server die we zelf hebben vervangen (⌘R na een update) is geen probleem
        guard let self = self, !self.closing, proc === self.server else { return }
        let log = self.output.replacingOccurrences(of: "<", with: "&lt;")
        self.showMessage("De editor-server is gestopt.<br><pre>\(log.suffix(3000))</pre>", error: true)
      }
    }
    do {
      try p.run()
      server = p
      serverStarted = Date()
    } catch {
      showMessage("Kon de server niet starten: \(error.localizedDescription)", error: true)
    }
  }

  func gotOutput(_ s: String) {
    output += s
    if output.count > 20000 { output = String(output.suffix(20000)) }
    guard !ready else { return }
    for line in output.split(separator: "\n") where line.hasPrefix("READY ") {
      ready = true
      if let url = URL(string: String(line.dropFirst(6)).trimmingCharacters(in: .whitespaces)) {
        web.load(URLRequest(url: url))
      }
    }
  }

  func showMessage(_ html: String, error: Bool = false) {
    let color = error ? "#b3261e" : "#8a867f"
    web.loadHTMLString("""
      <html><body style="font:14px -apple-system;padding:48px;color:\(color);background:#f6f5f3">
      <style>@media (prefers-color-scheme: dark){body{background:#161615!important}} pre{white-space:pre-wrap;color:#555;font-size:12px}</style>
      \(html)</body></html>
      """, baseURL: nil)
  }

  // ------------------------------------------------------------ afsluiten (eerst opslaan)

  func windowShouldClose(_ sender: NSWindow) -> Bool {
    if closing || !ready { return true }
    closing = true
    web.callAsyncJavaScript("return window.flushSave ? await window.flushSave() : true;", arguments: [:], in: nil, in: .page) { [weak self] _ in
      self?.window.close()
    }
    return false
  }

  func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

  func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
    if !ready || closing { return .terminateNow }
    closing = true
    web.callAsyncJavaScript("return window.flushSave ? await window.flushSave() : true;", arguments: [:], in: nil, in: .page) { _ in
      sender.reply(toApplicationShouldTerminate: true)
    }
    return .terminateLater
  }

  func applicationWillTerminate(_ note: Notification) {
    closing = true
    try? stdinPipe.fileHandleForWriting.close()
    server?.terminate()
  }

  // ------------------------------------------------------------ webview: dialogen, bestanden kiezen, links

  func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
               initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
    let a = NSAlert()
    a.messageText = message
    a.runModal()
    completionHandler()
  }

  func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
               initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
    let a = NSAlert()
    a.messageText = message
    a.addButton(withTitle: "OK")
    a.addButton(withTitle: "Annuleer")
    completionHandler(a.runModal() == .alertFirstButtonReturn)
  }

  func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?,
               initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
    let a = NSAlert()
    a.messageText = prompt
    // breed en meerdere regels hoog, zodat een lang webadres helemaal te zien is (Enter = OK)
    let field = NSTextField(frame: NSRect(x: 0, y: 0, width: 520, height: 72))
    field.usesSingleLineMode = false
    field.cell?.wraps = true
    field.cell?.isScrollable = false
    field.lineBreakMode = .byCharWrapping
    field.font = NSFont.systemFont(ofSize: 13)
    field.stringValue = defaultText ?? ""
    a.accessoryView = field
    a.addButton(withTitle: "OK")
    a.addButton(withTitle: "Annuleer")
    a.window.initialFirstResponder = field
    let ok = a.runModal() == .alertFirstButtonReturn
    completionHandler(ok ? field.stringValue.replacingOccurrences(of: "\n", with: "").trimmingCharacters(in: .whitespaces) : nil)
  }

  func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
               initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
    let panel = NSOpenPanel()
    panel.allowsMultipleSelection = parameters.allowsMultipleSelection
    panel.canChooseDirectories = parameters.allowsDirectories
    panel.canChooseFiles = true
    panel.beginSheetModal(for: window) { r in completionHandler(r == .OK ? panel.urls : nil) }
  }

  // window.open / target=_blank → in je gewone browser
  func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
               for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
    if let url = navigationAction.request.url { NSWorkspace.shared.open(url) }
    return nil
  }

  func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
               decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
    if let url = navigationAction.request.url, navigationAction.navigationType == .linkActivated,
       url.host != "127.0.0.1" {
      NSWorkspace.shared.open(url)
      return decisionHandler(.cancel)
    }
    // een bestand dat naast de editor wordt losgelaten mag het venster niet vervangen
    if let url = navigationAction.request.url, url.isFileURL { return decisionHandler(.cancel) }
    decisionHandler(.allow)
  }

  // ------------------------------------------------------------ menu (nodig voor ⌘C/⌘V/⌘Z in tekstvelden)

  func buildMenu() {
    let main = NSMenu()
    let appItem = NSMenuItem()
    main.addItem(appItem)
    let app = NSMenu()
    app.addItem(withTitle: "Over Archief Editor", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
    app.addItem(.separator())
    app.addItem(withTitle: "Verberg Archief Editor", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
    app.addItem(.separator())
    app.addItem(withTitle: "Stop Archief Editor", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
    appItem.submenu = app

    let editItem = NSMenuItem()
    main.addItem(editItem)
    let edit = NSMenu(title: "Wijzig")
    edit.addItem(withTitle: "Herstel", action: Selector(("undo:")), keyEquivalent: "z")
    let redo = edit.addItem(withTitle: "Opnieuw", action: Selector(("redo:")), keyEquivalent: "z")
    redo.keyEquivalentModifierMask = [.command, .shift]
    edit.addItem(.separator())
    edit.addItem(withTitle: "Knip", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
    edit.addItem(withTitle: "Kopieer", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
    edit.addItem(withTitle: "Plak", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
    edit.addItem(withTitle: "Selecteer alles", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
    editItem.submenu = edit

    let viewItem = NSMenuItem()
    main.addItem(viewItem)
    let view = NSMenu(title: "Weergave")
    view.addItem(withTitle: "Herlaad", action: #selector(reload), keyEquivalent: "r")
    viewItem.submenu = view

    let winItem = NSMenuItem()
    main.addItem(winItem)
    let win = NSMenu(title: "Venster")
    win.addItem(withTitle: "Minimaliseer", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
    win.addItem(withTitle: "Sluit", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
    winItem.submenu = win
    NSApp.mainMenu = main
    NSApp.windowsMenu = win
  }

  // ⌘R: opnieuw laden. Is de editor bijgewerkt (server.py nieuwer dan de draaiende server),
  // dan eerst alles opslaan, de server opnieuw starten en de editor opnieuw openen.
  @objc func reload() {
    let script = repoPath() + "/editor/server.py"
    let changed = ((try? FileManager.default.attributesOfItem(atPath: script)[.modificationDate]) as? Date)
      .map { $0 > serverStarted } ?? false
    guard changed, ready, !closing else { web.reload(); return }
    web.callAsyncJavaScript("return window.flushSave ? await window.flushSave() : true;", arguments: [:], in: nil, in: .page) { [weak self] _ in
      guard let self = self else { return }
      let old = self.server
      self.server = nil
      self.ready = false
      self.output = ""
      old?.terminate()
      self.showMessage("Archief Editor wordt bijgewerkt…")
      self.startServer()
    }
  }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
