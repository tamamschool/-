// ========================================
// قارئ الشاشة - Screen Reader Feature
// ========================================

class ScreenReader {
    constructor() {
        this.isEnabled = localStorage.getItem('screenReaderEnabled') === 'true';
        this.synth = window.speechSynthesis;
        this.isReading = false;
        this.currentUtterance = null;
        this.langMap = {
            'ar': 'ar-SA',
            'en': 'en-US',
            'fr': 'fr-FR'
        };
        this.currentLang = localStorage.getItem('language') || 'ar';
        this.init();
    }

    init() {
        setTimeout(() => {
            this.createToggleButton();
            this.setupEventListeners();
            if (this.isEnabled) {
                this.enable();
            }
        }, 100);
    }

    createToggleButton() {
        // تأكد من عدم إنشاء زر مكرر
        if (document.getElementById('screenReaderToggle')) return;

        const button = document.createElement('button');
        button.id = 'screenReaderToggle';
        button.className = 'screen-reader-toggle';
        button.setAttribute('aria-label', 'تشغيل/إيقاف قارئ الشاشة');
        button.setAttribute('aria-pressed', 'false');
        button.title = 'اضغط لتشغيل/إيقاف قارئ الشاشة';
        button.innerHTML = `
            <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/>
            </svg>
        `;
        
        button.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggle();
        });

        document.body.appendChild(button);
    }

    setupEventListeners() {
        // Read on hover
        document.addEventListener('mouseover', (e) => {
            if (!this.isEnabled || this.isReading) return;
            
            const element = e.target;
            if (this.shouldRead(element)) {
                this.readElement(element);
            }
        });

        // Read on focus (keyboard)
        document.addEventListener('focus', (e) => {
            if (!this.isEnabled || this.isReading) return;
            if (this.shouldRead(e.target)) {
                this.readElement(e.target);
            }
        }, true);

        // Language change
        if (window.changeLanguage) {
            const originalChangeLanguage = window.changeLanguage;
            window.changeLanguage = () => {
                originalChangeLanguage();
                const lang = localStorage.getItem('language') || 'ar';
                this.currentLang = lang;
            };
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Alt + R to toggle screen reader
            if (e.altKey && e.key === 'r') {
                e.preventDefault();
                this.toggle();
            }
            // Escape to stop reading
            if (e.key === 'Escape' && this.isReading) {
                this.stopReading();
            }
        });

        // Read full article on click
        document.addEventListener('click', (e) => {
            const articleCard = e.target.closest('.article-card');
            if (articleCard && this.isEnabled) {
                setTimeout(() => this.readFullArticle(), 600);
            }
        });
    }

    shouldRead(element) {
        const readableElements = [
            'button', 'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            'p', 'li'
        ];

        const readableClasses = [
            'article-card', 'card-title', 'card-description',
            'section-title', 'tips-title', 'box-title'
        ];

        // تحقق من الوسوم
        if (readableElements.includes(element.tagName.toLowerCase())) {
            return true;
        }

        // تحقق من الفئات
        for (let className of readableClasses) {
            if (element.classList.contains(className) || element.closest('.' + className)) {
                return true;
            }
        }

        return false;
    }

    readElement(element) {
        let text = this.extractText(element);
        if (text && text.length > 0) {
            this.speak(text);
        }
    }

    extractText(element) {
        let text = '';
        
        if (element.classList.contains('article-card')) {
            const title = element.querySelector('.card-title');
            const desc = element.querySelector('.card-description');
            text = (title?.textContent || '') + '. ' + (desc?.textContent || '');
        } else if (['BUTTON', 'A'].includes(element.tagName)) {
            text = element.textContent.trim();
        } else if (['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'LI'].includes(element.tagName)) {
            text = element.textContent.trim();
        } else {
            text = element.textContent.trim();
        }

        // تنظيف وتقصير النص
        text = text.replace(/\s+/g, ' ').trim();
        return text.substring(0, 300);
    }

    /**
     * قراءة المقالة الكاملة بالعربية
     */
    readFullArticle() {
        const article = document.querySelector('article:not(.hidden)');
        if (!article) {
            this.speak('لا توجد مقالة لقراءتها');
            return;
        }

        let fullText = '';

        // العنوان الرئيسي
        const title = article.querySelector('.article-title');
        if (title) {
            fullText += title.textContent.trim() + '\n\n';
        }

        // محتوى المقالة
        const body = article.querySelector('.article-body');
        if (body) {
            // احصل على جميع الفقرات والعناوين
            const paragraphs = body.querySelectorAll('p');
            paragraphs.forEach((p) => {
                const text = p.textContent.trim();
                if (text.length > 0) {
                    fullText += text + '\n\n';
                }
            });

            // احصل على العناوين الفرعية
            const headings = body.querySelectorAll('h2, h3');
            headings.forEach((h) => {
                const text = h.textContent.trim();
                if (text.length > 0) {
                    fullText += '\n' + text + '\n';
                }
            });

            // احصل على القوائم
            const lists = body.querySelectorAll('ul');
            lists.forEach((ul) => {
                const items = ul.querySelectorAll('li');
                items.forEach((li) => {
                    const text = li.textContent.trim();
                    if (text.length > 0) {
                        fullText += '• ' + text + '\n';
                    }
                });
                fullText += '\n';
            });

            // احصل على الصناديق المعلومات
            const boxes = body.querySelectorAll('.info-box, .tips-box');
            boxes.forEach((box) => {
                const boxTitle = box.querySelector('.box-title, .tips-title');
                if (boxTitle) {
                    fullText += '\n' + boxTitle.textContent.trim() + ':\n';
                }
                const boxItems = box.querySelectorAll('li');
                boxItems.forEach((li) => {
                    const text = li.textContent.trim();
                    if (text.length > 0) {
                        fullText += '• ' + text + '\n';
                    }
                });
            });
        }

        if (fullText.length > 0) {
            fullText = fullText.replace(/\s+/g, ' ').trim();
            this.speak(fullText);
        }
    }

    speak(text) {
        if (!text || text.length === 0) return;

        // إيقاف القراءة السابقة
        this.synth.cancel();

        // تنظيف النص
        text = text.replace(/\s+/g, ' ').trim();

        // تقسيم النص إلى أجزاء
        const chunks = this.splitText(text, 500);

        // قراءة كل جزء
        chunks.forEach((chunk, index) => {
            setTimeout(() => {
                const utterance = new SpeechSynthesisUtterance(chunk);
                utterance.lang = this.langMap[this.currentLang] || 'ar-SA';
                utterance.rate = 0.9;
                utterance.pitch = 1;
                utterance.volume = 1;

                if (index === 0) {
                    utterance.onstart = () => {
                        this.isReading = true;
                        this.updateButtonState();
                    };
                }

                if (index === chunks.length - 1) {
                    utterance.onend = () => {
                        this.isReading = false;
                        this.updateButtonState();
                    };
                }

                utterance.onerror = (error) => {
                    console.error('خطأ في القراءة:', error);
                    this.isReading = false;
                    this.updateButtonState();
                };

                try {
                    this.synth.speak(utterance);
                } catch (error) {
                    console.error('خطأ في Web Speech API:', error);
                }
            }, index * 100);
        });
    }

    /**
     * تقسيم النص إلى أجزاء معقولة
     */
    splitText(text, maxLength) {
        if (!text || text.length <= maxLength) {
            return [text];
        }

        const chunks = [];
        let current = '';
        const words = text.split(' ');

        words.forEach((word) => {
            if ((current + word + ' ').length <= maxLength) {
                current += word + ' ';
            } else {
                if (current) {
                    chunks.push(current.trim());
                }
                current = word + ' ';
            }
        });

        if (current) {
            chunks.push(current.trim());
        }

        return chunks;
    }

    toggle() {
        if (this.isEnabled) {
            this.disable();
        } else {
            this.enable();
        }
    }

    enable() {
        this.isEnabled = true;
        localStorage.setItem('screenReaderEnabled', 'true');
        this.updateButtonState();
        this.announceStatus('قارئ الشاشة مفعل الآن');
    }

    disable() {
        this.isEnabled = false;
        this.stopReading();
        localStorage.setItem('screenReaderEnabled', 'false');
        this.updateButtonState();
        this.announceStatus('قارئ الشاشة موقف الآن');
    }

    stopReading() {
        this.synth.cancel();
        this.isReading = false;
        this.updateButtonState();
    }

    announceStatus(message) {
        const utterance = new SpeechSynthesisUtterance(message);
        utterance.lang = this.langMap[this.currentLang] || 'ar-SA';
        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.volume = 1;
        
        try {
            this.synth.speak(utterance);
        } catch (error) {
            console.error('خطأ في الإعلان:', error);
        }
    }

    updateButtonState() {
        const button = document.getElementById('screenReaderToggle');
        if (button) {
            if (this.isEnabled) {
                button.classList.add('active');
                button.setAttribute('aria-pressed', 'true');
            } else {
                button.classList.remove('active');
                button.setAttribute('aria-pressed', 'false');
            }

            if (this.isReading) {
                button.classList.add('reading');
            } else {
                button.classList.remove('reading');
            }
        }
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.screenReader = new ScreenReader();
    });
} else {
    window.screenReader = new ScreenReader();
}

// Global functions for external use
function readCurrentArticle() {
    if (window.screenReader) {
        window.screenReader.readFullArticle();
    }
}

function stopReading() {
    if (window.screenReader) {
        window.screenReader.stopReading();
    }
}

function toggleScreenReader() {
    if (window.screenReader) {
        window.screenReader.toggle();
    }
}
