// android/app/src/main/java/com/xsaver/ShareActivity.kt
// ─────────────────────────────────────────────────────────────
// هذه Activity تستقبل المشاركة من تطبيق X على Android
// عند الضغط على "مشاركة" في X واختيار "X Saver"
// يتم تشغيل هذا الكود لاستخراج الرابط وفتح التطبيق
// ─────────────────────────────────────────────────────────────

package com.xsaver

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import com.facebook.react.ReactApplication

class ShareActivity : Activity() {
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // استقبال Intent من تطبيق X
        handleShareIntent(intent)
    }
    
    private fun handleShareIntent(intent: Intent?) {
        if (intent?.action == Intent.ACTION_SEND) {
            when (intent.type) {
                "text/plain" -> {
                    val sharedText = intent.getStringExtra(Intent.EXTRA_TEXT) ?: ""
                    val sharedSubject = intent.getStringExtra(Intent.EXTRA_SUBJECT) ?: ""
                    
                    // استخراج الرابط من النص
                    val url = extractURL(sharedText) ?: sharedText
                    
                    // فتح التطبيق الرئيسي مع تمرير البيانات
                    openMainApp(url = url, text = sharedText)
                }
            }
        }
        finish()
    }
    
    private fun extractURL(text: String): String? {
        val urlPattern = Regex("https?://[^\\s]+")
        return urlPattern.find(text)?.value
    }
    
    private fun openMainApp(url: String, text: String) {
        val mainIntent = Intent(this, MainActivity::class.java).apply {
            action = "SHARE_FROM_X"
            putExtra("sharedURL", url)
            putExtra("sharedText", text)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        }
        startActivity(mainIntent)
    }
}
