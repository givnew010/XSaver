// ios/ShareExtension/ShareViewController.swift
// ─────────────────────────────────────────────────────────
// هذا هو الـ View Controller الخاص بـ Share Extension على iOS
// عندما يضغط المستخدم "مشاركة" في تطبيق X ويختار "X Saver"
// يتم تشغيل هذا الكود لاستقبال الرابط وفتح التطبيق الرئيسي
// ─────────────────────────────────────────────────────────

import UIKit
import Social
import MobileCoreServices

class ShareViewController: UIViewController {
    
    // App Group identifier - يجب أن يتطابق مع ما في app.json
    let appGroupIdentifier = "group.com.yourcompany.xsaver"
    
    // URL scheme للتطبيق الرئيسي
    let appURLScheme = "xsaver"
    
    override func viewDidLoad() {
        super.viewDidLoad()
        extractSharedData()
    }
    
    private func extractSharedData() {
        guard let extensionItem = extensionContext?.inputItems.first as? NSExtensionItem,
              let attachments = extensionItem.attachments else {
            cancel()
            return
        }
        
        // محاولة استخراج رابط URL أولاً
        let urlType = kUTTypeURL as String
        let textType = kUTTypeText as String
        
        for attachment in attachments {
            // محاولة استخراج رابط
            if attachment.hasItemConformingToTypeIdentifier(urlType) {
                attachment.loadItem(forTypeIdentifier: urlType, options: nil) { [weak self] (data, error) in
                    guard let self = self else { return }
                    
                    var sharedURL = ""
                    if let url = data as? URL {
                        sharedURL = url.absoluteString
                    } else if let urlString = data as? String {
                        sharedURL = urlString
                    }
                    
                    // حفظ الرابط في App Group UserDefaults
                    self.saveToAppGroup(url: sharedURL, text: "")
                    
                    DispatchQueue.main.async {
                        self.openMainApp(with: sharedURL)
                    }
                }
                return
            }
            
            // إذا لم يكن رابطاً، نحاول استخراج نص
            if attachment.hasItemConformingToTypeIdentifier(textType) {
                attachment.loadItem(forTypeIdentifier: textType, options: nil) { [weak self] (data, error) in
                    guard let self = self else { return }
                    
                    let sharedText = data as? String ?? ""
                    
                    // استخراج الرابط من النص إذا وُجد
                    let extractedURL = self.extractURLFromText(sharedText)
                    
                    self.saveToAppGroup(url: extractedURL ?? "", text: sharedText)
                    
                    DispatchQueue.main.async {
                        self.openMainApp(with: extractedURL ?? sharedText)
                    }
                }
                return
            }
        }
        
        cancel()
    }
    
    // ─── حفظ البيانات في App Group ───────────────────────
    private func saveToAppGroup(url: String, text: String) {
        let defaults = UserDefaults(suiteName: appGroupIdentifier)
        defaults?.set(url, forKey: "sharedURL")
        defaults?.set(text, forKey: "sharedText")
        defaults?.set(Date().timeIntervalSince1970, forKey: "sharedAt")
        defaults?.synchronize()
    }
    
    // ─── فتح التطبيق الرئيسي ─────────────────────────────
    private func openMainApp(with data: String) {
        let encoded = data.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
        
        // فتح التطبيق عبر URL Scheme مع تمرير البيانات
        let urlString = "\(appURLScheme)://share?url=\(encoded)"
        
        guard let url = URL(string: urlString),
              let context = extensionContext else { return }
        
        // إغلاق الـ Extension أولاً ثم فتح التطبيق
        context.completeRequest(returningItems: [], completionHandler: { _ in
            // هذه الطريقة تعمل في iOS 16+
            // لإصدارات أقدم استخدم openURL عبر responder chain
            _ = self.perform(#selector(UIApplication.open(_:options:completionHandler:)),
                           with: url)
        })
    }
    
    // ─── استخراج رابط من نص ──────────────────────────────
    private func extractURLFromText(_ text: String) -> String? {
        let detector = try? NSDataDetector(types: NSTextCheckingResult.CheckingType.link.rawValue)
        let matches = detector?.matches(in: text, options: [], range: NSRange(text.startIndex..., in: text))
        return matches?.first.flatMap { $0.url?.absoluteString }
    }
    
    private func cancel() {
        extensionContext?.cancelRequest(withError: NSError(domain: "XSaver", code: 0))
    }
}
