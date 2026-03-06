// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeColorPalette();
    initializeSearch();
    initializeBuildingIcons();
    initializeQuickActions();
    initializeButtons();
    initializePanelToggle();
    showWelcomeMessage();
});

// Color Palette Functionality
function initializeColorPalette() {
    const colorItems = document.querySelectorAll('.color-item');
    const previewHeader = document.getElementById('previewHeader');
    const previewButton = document.querySelector('.preview-button');
    
    colorItems.forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all items
            colorItems.forEach(ci => ci.classList.remove('active'));
            
            // Add active class to clicked item
            this.classList.add('active');
            
            // Get the selected color
            const selectedColor = this.dataset.color;
            
            // Update preview elements
            if (previewHeader) {
                previewHeader.style.backgroundColor = selectedColor;
            }
            
            if (previewButton) {
                previewButton.style.backgroundColor = selectedColor;
            }
            
            // Update main theme color
            updateThemeColor(selectedColor);
            
            // Show color change notification
            showNotification(`Renk ${selectedColor} olarak değiştirildi!`, 'success');
            
            // Add ripple effect
            createRippleEffect(this, selectedColor);
        });
        
        // Add hover effect
        item.addEventListener('mouseenter', function() {
            const color = this.dataset.color;
            this.style.boxShadow = `0 5px 15px ${color}40`;
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.boxShadow = '';
        });
    });
}

// Update Theme Color
function updateThemeColor(color) {
    const root = document.documentElement;
    
    // Update CSS custom properties if they exist
    root.style.setProperty('--primary-color', color);
    
    // Update other elements that should match the theme
    const primaryElements = document.querySelectorAll('.primary-btn, .search-btn');
    primaryElements.forEach(el => {
        el.style.background = `linear-gradient(135deg, ${color}, ${adjustBrightness(color, 20)})`;
    });
    
    // Update feature icons
    const featureIcons = document.querySelectorAll('.feature-icon');
    featureIcons.forEach(icon => {
        icon.style.background = `linear-gradient(135deg, ${color}, ${adjustBrightness(color, 20)})`;
    });
}

// Adjust color brightness
function adjustBrightness(hex, percent) {
    const num = parseInt(hex.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
        (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
        (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
}

// Search Functionality
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.querySelector('.search-btn');
    
    // Search suggestions
    const suggestions = [
        'mavi renk', 'kırmızı renk', 'yeşil renk', 'mor renk',
        'header ekle', 'buton ekle', 'metin ekle', 'resim ekle',
        'modern tasarım', 'minimalist', 'renkli', 'profesyonel'
    ];
    
    searchInput.addEventListener('input', function() {
        const value = this.value.toLowerCase();
        
        if (value.length > 2) {
            const matches = suggestions.filter(s => s.includes(value));
            showSearchSuggestions(matches, this);
        } else {
            hideSearchSuggestions();
        }
    });
    
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
    
    // Add search animation
    searchInput.addEventListener('focus', function() {
        this.parentElement.style.transform = 'scale(1.02)';
    });
    
    searchInput.addEventListener('blur', function() {
        this.parentElement.style.transform = 'scale(1)';
        setTimeout(hideSearchSuggestions, 200);
    });
}

function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const query = searchInput.value.toLowerCase().trim();
    
    if (!query) {
        showNotification('Lütfen arama terimi girin', 'warning');
        return;
    }
    
    // Handle color searches
    const colorMap = {
        'mavi': '#3b82f6',
        'kırmızı': '#ef4444', 
        'yeşil': '#10b981',
        'turuncu': '#f59e0b',
        'mor': '#8b5cf6',
        'pembe': '#ec4899',
        'cyan': '#06b6d4',
        'lime': '#84cc16'
    };
    
    for (const [colorName, colorValue] of Object.entries(colorMap)) {
        if (query.includes(colorName)) {
            const colorItem = document.querySelector(`[data-color="${colorValue}"]`);
            if (colorItem) {
                colorItem.click();
                showNotification(`${colorName.charAt(0).toUpperCase() + colorName.slice(1)} renk uygulandı!`, 'success');
                searchInput.value = '';
                return;
            }
        }
    }
    
    // Handle element searches
    if (query.includes('header') || query.includes('başlık')) {
        highlightElement('header');
        showNotification('Header öğesi vurgulandı', 'info');
    } else if (query.includes('buton')) {
        highlightElement('button');
        showNotification('Buton öğesi vurgulandı', 'info');
    } else if (query.includes('metin')) {
        highlightElement('text');
        showNotification('Metin öğesi vurgulandı', 'info');
    } else {
        showNotification('Arama sonucu bulunamadı', 'warning');
    }
    
    searchInput.value = '';
}

function showSearchSuggestions(matches, input) {
    hideSearchSuggestions();
    
    if (matches.length === 0) return;
    
    const suggestions = document.createElement('div');
    suggestions.className = 'search-suggestions';
    suggestions.style.cssText = `
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: white;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        z-index: 1000;
        margin-top: 5px;
        max-height: 200px;
        overflow-y: auto;
    `;
    
    matches.slice(0, 5).forEach(match => {
        const item = document.createElement('div');
        item.textContent = match;
        item.style.cssText = `
            padding: 0.75rem 1rem;
            cursor: pointer;
            transition: background 0.2s;
            border-bottom: 1px solid #f1f5f9;
        `;
        
        item.addEventListener('mouseenter', () => {
            item.style.background = '#f8fafc';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.background = '';
        });
        
        item.addEventListener('click', () => {
            input.value = match;
            performSearch();
            hideSearchSuggestions();
        });
        
        suggestions.appendChild(item);
    });
    
    input.parentElement.style.position = 'relative';
    input.parentElement.appendChild(suggestions);
}

function hideSearchSuggestions() {
    const existing = document.querySelector('.search-suggestions');
    if (existing) {
        existing.remove();
    }
}

// Building Icons Functionality
function initializeBuildingIcons() {
    const iconItems = document.querySelectorAll('.icon-item');
    
    iconItems.forEach(item => {
        item.addEventListener('click', function() {
            const element = this.dataset.element;
            addElementToPreview(element);
            
            // Add click animation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
            
            showNotification(`${element.charAt(0).toUpperCase() + element.slice(1)} öğesi eklendi!`, 'success');
        });
        
        // Add hover animation
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-3px) scale(1.05)';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    });
}

function addElementToPreview(elementType) {
    const previewContent = document.querySelector('.preview-content');
    
    const elementTemplates = {
        header: '<h3 style="color: #1e293b; margin: 0.5rem 0;">Yeni Başlık</h3>',
        text: '<p style="color: #64748b; font-size: 0.7rem; margin: 0.3rem 0;">Yeni metin içeriği</p>',
        image: '<div style="width: 100%; height: 30px; background: #e2e8f0; border-radius: 4px; margin: 0.5rem 0; display: flex; align-items: center; justify-content: center; font-size: 0.6rem; color: #64748b;">📷 Resim</div>',
        button: '<div style="background: #2563eb; color: white; padding: 0.3rem 0.6rem; border-radius: 4px; display: inline-block; font-size: 0.7rem; margin: 0.3rem 0.3rem 0.3rem 0;">Yeni Buton</div>',
        nav: '<div style="background: rgba(37, 99, 235, 0.1); padding: 0.3rem; border-radius: 4px; margin: 0.5rem 0; font-size: 0.6rem; color: #2563eb;">🧭 Navigasyon Menüsü</div>',
        footer: '<div style="background: #f1f5f9; padding: 0.3rem; text-align: center; font-size: 0.6rem; color: #64748b; margin: 0.5rem 0;">© Footer Alanı</div>',
        form: '<div style="border: 1px solid #e2e8f0; padding: 0.5rem; border-radius: 4px; margin: 0.5rem 0; font-size: 0.6rem; color: #64748b;">📝 İletişim Formu</div>',
        gallery: '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2px; margin: 0.5rem 0;"><div style="background: #e2e8f0; height: 20px; border-radius: 2px;"></div><div style="background: #e2e8f0; height: 20px; border-radius: 2px;"></div></div>'
    };
    
    const newElement = document.createElement('div');
    newElement.innerHTML = elementTemplates[elementType] || elementTemplates.text;
    newElement.style.animation = 'fadeInUp 0.5s ease-out';
    
    previewContent.appendChild(newElement);
    
    // Scroll to show new element
    previewContent.scrollTop = previewContent.scrollHeight;
}

function highlightElement(elementType) {
    const iconItem = document.querySelector(`[data-element="${elementType}"]`);
    if (iconItem) {
        iconItem.style.background = '#eff6ff';
        iconItem.style.borderColor = '#2563eb';
        iconItem.style.transform = 'scale(1.05)';
        
        setTimeout(() => {
            iconItem.style.background = '';
            iconItem.style.borderColor = '';
            iconItem.style.transform = '';
        }, 2000);
    }
}

// Quick Actions
function initializeQuickActions() {
    const resetBtn = document.getElementById('resetBtn');
    const saveBtn = document.getElementById('saveBtn');
    const exportBtn = document.getElementById('exportBtn');
    
    resetBtn.addEventListener('click', function() {
        resetPreview();
        showNotification('Önizleme sıfırlandı', 'info');
    });
    
    saveBtn.addEventListener('click', function() {
        saveDesign();
        showNotification('Tasarım kaydedildi', 'success');
    });
    
    exportBtn.addEventListener('click', function() {
        exportDesign();
        showNotification('Tasarım indiriliyor...', 'info');
    });
}

function resetPreview() {
    const previewContent = document.querySelector('.preview-content');
    previewContent.innerHTML = `
        <h2>Başlık</h2>
        <p>Bu bir örnek içeriktir. Renkleri değiştirerek nasıl göründüğünü görebilirsiniz.</p>
        <div class="preview-button">Buton</div>
    `;
    
    // Reset to default color
    const defaultColor = '#3b82f6';
    const colorItems = document.querySelectorAll('.color-item');
    colorItems.forEach(item => item.classList.remove('active'));
    document.querySelector(`[data-color="${defaultColor}"]`).classList.add('active');
    updateThemeColor(defaultColor);
}

function saveDesign() {
    const design = {
        color: document.querySelector('.color-item.active').dataset.color,
        content: document.querySelector('.preview-content').innerHTML,
        timestamp: new Date().toISOString()
    };
    
    localStorage.setItem('webstudio-design', JSON.stringify(design));
}

function exportDesign() {
    const design = {
        color: document.querySelector('.color-item.active').dataset.color,
        content: document.querySelector('.preview-content').innerHTML,
        timestamp: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(design, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'webstudio-design.json';
    link.click();
}

// Button Functionality
function initializeButtons() {
    const startDesignBtn = document.getElementById('startDesignBtn');
    const viewTemplatesBtn = document.getElementById('viewTemplatesBtn');
    
    startDesignBtn.addEventListener('click', function() {
        scrollToPanel();
        showNotification('Tasarım paneli açıldı! Sağ paneli kullanarak tasarımınızı yapın.', 'success');
    });
    
    viewTemplatesBtn.addEventListener('click', function() {
        showTemplateModal();
    });
}

function scrollToPanel() {
    const rightPanel = document.querySelector('.right-panel');
    rightPanel.scrollIntoView({ behavior: 'smooth' });
    
    // Add highlight effect
    rightPanel.style.boxShadow = '0 0 30px rgba(37, 99, 235, 0.3)';
    setTimeout(() => {
        rightPanel.style.boxShadow = '';
    }, 2000);
}

function showTemplateModal() {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        animation: fadeIn 0.3s ease-out;
    `;
    
    modal.innerHTML = `
        <div style="background: white; padding: 2rem; border-radius: 20px; max-width: 500px; width: 90%; text-align: center;">
            <h3 style="margin-bottom: 1rem; color: #1e293b;">Şablonlar</h3>
            <p style="color: #64748b; margin-bottom: 2rem;">Yakında daha fazla şablon eklenecek!</p>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 2rem;">
                <div style="border: 2px solid #e2e8f0; border-radius: 10px; padding: 1rem; cursor: pointer;" onclick="selectTemplate('modern')">
                    <div style="background: #2563eb; height: 30px; border-radius: 4px; margin-bottom: 0.5rem;"></div>
                    <p style="font-size: 0.8rem; color: #64748b;">Modern</p>
                </div>
                <div style="border: 2px solid #e2e8f0; border-radius: 10px; padding: 1rem; cursor: pointer;" onclick="selectTemplate('minimal')">
                    <div style="background: #64748b; height: 30px; border-radius: 4px; margin-bottom: 0.5rem;"></div>
                    <p style="font-size: 0.8rem; color: #64748b;">Minimal</p>
                </div>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" style="background: #2563eb; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 25px; cursor: pointer;">Kapat</button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Panel Toggle
function initializePanelToggle() {
    const panelToggle = document.getElementById('panelToggle');
    const rightPanel = document.querySelector('.right-panel');
    
    panelToggle.addEventListener('click', function() {
        rightPanel.classList.toggle('collapsed');
        
        if (rightPanel.classList.contains('collapsed')) {
            rightPanel.style.transform = 'translateX(100%)';
            this.innerHTML = '<i class="fas fa-chevron-left"></i>';
        } else {
            rightPanel.style.transform = 'translateX(0)';
            this.innerHTML = '<i class="fas fa-chevron-right"></i>';
        }
    });
}

// Utility Functions
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#2563eb'
    };
    
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colors[type]};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        animation: slideInRight 0.5s ease-out;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        max-width: 300px;
    `;
    
    notification.innerHTML = `${icons[type]} ${message}`;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease-out forwards';
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 3000);
}

function createRippleEffect(element, color) {
    const ripple = document.createElement('div');
    ripple.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        width: 0;
        height: 0;
        border-radius: 50%;
        background: ${color};
        opacity: 0.6;
        transform: translate(-50%, -50%);
        animation: ripple 0.6s ease-out;
        pointer-events: none;
    `;
    
    element.style.position = 'relative';
    element.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

function showWelcomeMessage() {
    setTimeout(() => {
        showNotification('WebStudio\'ya hoş geldiniz! Sağ paneli kullanarak tasarımınızı yapabilirsiniz.', 'info');
    }, 1000);
}

// Global functions for template selection
window.selectTemplate = function(template) {
    const templates = {
        modern: {
            color: '#2563eb',
            content: `
                <h2>Modern Tasarım</h2>
                <p>Çağdaş ve şık bir web sitesi tasarımı</p>
                <div class="preview-button">Keşfet</div>
                <div style="background: #f1f5f9; padding: 0.5rem; border-radius: 4px; margin: 0.5rem 0; font-size: 0.7rem;">Modern özellikler</div>
            `
        },
        minimal: {
            color: '#64748b',
            content: `
                <h2>Minimal Tasarım</h2>
                <p>Sade ve temiz bir web sitesi tasarımı</p>
                <div class="preview-button">Başla</div>
            `
        }
    };
    
    const selectedTemplate = templates[template];
    if (selectedTemplate) {
        // Apply template
        document.querySelector('.preview-content').innerHTML = selectedTemplate.content;
        
        // Change color
        const colorItem = document.querySelector(`[data-color="${selectedTemplate.color}"]`);
        if (colorItem) {
            colorItem.click();
        }
        
        showNotification(`${template.charAt(0).toUpperCase() + template.slice(1)} şablon uygulandı!`, 'success');
        
        // Close modal
        document.querySelector('[style*="position: fixed"]').remove();
    }
};

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    @keyframes fadeIn {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }
    
    @keyframes ripple {
        to {
            width: 100px;
            height: 100px;
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

console.log('🎨 WebStudio loaded successfully!');



// Showcase Functionality
let showcaseCurrentIndex = 0;
let showcaseAutoPlay = true;
let showcaseInterval;
const showcaseItems = document.querySelectorAll('.showcase-item');
const showcaseIndicators = document.querySelectorAll('.indicator');
const showcasePrevBtn = document.getElementById('showcasePrev');
const showcaseNextBtn = document.getElementById('showcaseNext');
const playPauseBtn = document.getElementById('playPauseBtn');
const progressFill = document.getElementById('progressFill');

// Initialize Showcase
function initializeShowcase() {
    if (showcaseItems.length === 0) return;
    
    // Set up navigation
    if (showcasePrevBtn) {
        showcasePrevBtn.addEventListener('click', () => {
            changeShowcaseSlide(showcaseCurrentIndex - 1);
        });
    }
    
    if (showcaseNextBtn) {
        showcaseNextBtn.addEventListener('click', () => {
            changeShowcaseSlide(showcaseCurrentIndex + 1);
        });
    }
    
    // Set up indicators
    showcaseIndicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
            changeShowcaseSlide(index);
        });
    });
    
    // Set up play/pause button
    if (playPauseBtn) {
        playPauseBtn.addEventListener('click', toggleShowcaseAutoPlay);
    }
    
    // Start autoplay
    startShowcaseAutoPlay();
    
    // Add touch/swipe support
    addShowcaseSwipeSupport();
    
    // Add keyboard navigation
    addShowcaseKeyboardSupport();
    
    // Initialize first slide
    updateShowcaseSlide();
    
    console.log('🎨 Showcase initialized with', showcaseItems.length, 'items');
}

// Change Showcase Slide
function changeShowcaseSlide(newIndex) {
    const prevIndex = showcaseCurrentIndex;
    
    // Handle wrap around
    if (newIndex >= showcaseItems.length) {
        showcaseCurrentIndex = 0;
    } else if (newIndex < 0) {
        showcaseCurrentIndex = showcaseItems.length - 1;
    } else {
        showcaseCurrentIndex = newIndex;
    }
    
    // Add transition classes
    showcaseItems[prevIndex].classList.add('exiting');
    showcaseItems[showcaseCurrentIndex].classList.add('entering');
    
    // Update slide after a short delay for smooth animation
    setTimeout(() => {
        updateShowcaseSlide();
        
        // Clean up transition classes
        showcaseItems.forEach(item => {
            item.classList.remove('entering', 'exiting');
        });
    }, 50);
    
    // Reset progress bar
    resetProgressBar();
    
    // Show slide change notification
    showNotification(`Slide ${showcaseCurrentIndex + 1} gösteriliyor`, 'info');
}

// Update Showcase Slide
function updateShowcaseSlide() {
    // Update items
    showcaseItems.forEach((item, index) => {
        item.classList.remove('active', 'prev', 'next');
        
        if (index === showcaseCurrentIndex) {
            item.classList.add('active');
        } else if (index === showcaseCurrentIndex - 1 || 
                  (showcaseCurrentIndex === 0 && index === showcaseItems.length - 1)) {
            item.classList.add('prev');
        } else if (index === showcaseCurrentIndex + 1 || 
                  (showcaseCurrentIndex === showcaseItems.length - 1 && index === 0)) {
            item.classList.add('next');
        }
    });
    
    // Update indicators
    showcaseIndicators.forEach((indicator, index) => {
        indicator.classList.toggle('active', index === showcaseCurrentIndex);
    });
    
    // Add entrance animation to creator info
    const activeItem = showcaseItems[showcaseCurrentIndex];
    const creatorInfo = activeItem.querySelector('.creator-info');
    if (creatorInfo) {
        creatorInfo.style.animation = 'none';
        setTimeout(() => {
            creatorInfo.style.animation = 'slideInFromRight 0.8s ease-out';
        }, 300);
    }
    
    // Add entrance animation to website mockup
    const websiteMockup = activeItem.querySelector('.website-mockup');
    if (websiteMockup) {
        websiteMockup.style.animation = 'none';
        setTimeout(() => {
            websiteMockup.style.animation = 'slideInFromLeft 0.8s ease-out';
        }, 100);
    }
}

// Autoplay Functions
function startShowcaseAutoPlay() {
    if (!showcaseAutoPlay) return;
    
    showcaseInterval = setInterval(() => {
        changeShowcaseSlide(showcaseCurrentIndex + 1);
    }, 5000);
    
    // Start progress bar animation
    animateProgressBar();
}

function stopShowcaseAutoPlay() {
    if (showcaseInterval) {
        clearInterval(showcaseInterval);
        showcaseInterval = null;
    }
}

function toggleShowcaseAutoPlay() {
    showcaseAutoPlay = !showcaseAutoPlay;
    
    if (showcaseAutoPlay) {
        startShowcaseAutoPlay();
        playPauseBtn.innerHTML = '<i class="fas fa-pause"></i><span>Duraklat</span>';
        showNotification('Otomatik geçiş başlatıldı', 'success');
    } else {
        stopShowcaseAutoPlay();
        playPauseBtn.innerHTML = '<i class="fas fa-play"></i><span>Başlat</span>';
        showNotification('Otomatik geçiş durduruldu', 'info');
    }
}

// Progress Bar Animation
function animateProgressBar() {
    if (!progressFill || !showcaseAutoPlay) return;
    
    progressFill.style.width = '0%';
    progressFill.style.transition = 'width 5s linear';
    
    setTimeout(() => {
        progressFill.style.width = '100%';
    }, 100);
}

function resetProgressBar() {
    if (!progressFill) return;
    
    progressFill.style.transition = 'none';
    progressFill.style.width = '0%';
    
    setTimeout(() => {
        animateProgressBar();
    }, 100);
}

// Touch/Swipe Support
function addShowcaseSwipeSupport() {
    let startX = 0;
    let startY = 0;
    let endX = 0;
    let endY = 0;
    
    const showcaseSlider = document.getElementById('showcaseSlider');
    if (!showcaseSlider) return;
    
    showcaseSlider.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
    }, { passive: true });
    
    showcaseSlider.addEventListener('touchend', (e) => {
        endX = e.changedTouches[0].clientX;
        endY = e.changedTouches[0].clientY;
        
        const deltaX = endX - startX;
        const deltaY = endY - startY;
        
        // Check if horizontal swipe is more significant than vertical
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
            if (deltaX > 0) {
                // Swipe right - previous slide
                changeShowcaseSlide(showcaseCurrentIndex - 1);
            } else {
                // Swipe left - next slide
                changeShowcaseSlide(showcaseCurrentIndex + 1);
            }
        }
    }, { passive: true });
}

// Keyboard Support
function addShowcaseKeyboardSupport() {
    document.addEventListener('keydown', (e) => {
        // Only handle keys when showcase is in view
        const showcaseSection = document.querySelector('.showcase-section');
        if (!showcaseSection || !isElementInViewport(showcaseSection)) return;
        
        switch (e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                changeShowcaseSlide(showcaseCurrentIndex - 1);
                break;
            case 'ArrowRight':
                e.preventDefault();
                changeShowcaseSlide(showcaseCurrentIndex + 1);
                break;
            case ' ':
                e.preventDefault();
                toggleShowcaseAutoPlay();
                break;
            case 'Home':
                e.preventDefault();
                changeShowcaseSlide(0);
                break;
            case 'End':
                e.preventDefault();
                changeShowcaseSlide(showcaseItems.length - 1);
                break;
        }
    });
}

// Utility function to check if element is in viewport
function isElementInViewport(el) {
    const rect = el.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// Pause autoplay when user hovers over showcase
function addShowcaseHoverPause() {
    const showcaseContainer = document.querySelector('.showcase-container');
    if (!showcaseContainer) return;
    
    showcaseContainer.addEventListener('mouseenter', () => {
        if (showcaseAutoPlay) {
            stopShowcaseAutoPlay();
        }
    });
    
    showcaseContainer.addEventListener('mouseleave', () => {
        if (showcaseAutoPlay) {
            startShowcaseAutoPlay();
        }
    });
}

// Add intersection observer for showcase animations
function addShowcaseIntersectionObserver() {
    const showcaseSection = document.querySelector('.showcase-section');
    if (!showcaseSection) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Start animations when section comes into view
                entry.target.classList.add('animate-in');
                
                // Start autoplay if it was paused
                if (showcaseAutoPlay && !showcaseInterval) {
                    startShowcaseAutoPlay();
                }
            } else {
                // Pause autoplay when section is out of view
                stopShowcaseAutoPlay();
            }
        });
    }, { threshold: 0.3 });
    
    observer.observe(showcaseSection);
}

// Enhanced creator card interactions
function addCreatorCardInteractions() {
    const creatorCards = document.querySelectorAll('.showcase-creator');
    
    creatorCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateX(10px)';
            card.style.boxShadow = '0 20px 60px rgba(0, 0, 0, 0.15)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateX(0)';
            card.style.boxShadow = '';
        });
        
        // Add click interaction
        card.addEventListener('click', () => {
            const creatorName = card.querySelector('h4').textContent;
            const creatorRole = card.querySelector('p').textContent;
            showNotification(`${creatorName} - ${creatorRole} profili görüntüleniyor`, 'info');
            
            // Add ripple effect
            createRippleEffect(card, '#2563eb');
        });
    });
}

// Enhanced website mockup interactions
function addWebsiteMockupInteractions() {
    const websiteMockups = document.querySelectorAll('.website-mockup');
    
    websiteMockups.forEach(mockup => {
        mockup.addEventListener('mouseenter', () => {
            mockup.style.transform = 'perspective(1000px) rotateY(0deg) scale(1.05)';
        });
        
        mockup.addEventListener('mouseleave', () => {
            mockup.style.transform = 'perspective(1000px) rotateY(-5deg) scale(1)';
        });
        
        // Add click interaction
        mockup.addEventListener('click', () => {
            const websiteUrl = mockup.querySelector('.mockup-url').textContent;
            showNotification(`${websiteUrl} sitesi önizlemesi açılıyor`, 'info');
            
            // Add zoom animation
            mockup.style.transform = 'perspective(1000px) rotateY(0deg) scale(1.1)';
            setTimeout(() => {
                mockup.style.transform = 'perspective(1000px) rotateY(-5deg) scale(1)';
            }, 300);
        });
    });
}

// Update the main initialization to include showcase
const originalDOMContentLoaded = document.addEventListener;
document.addEventListener('DOMContentLoaded', function() {
    // Original functions
    initializeColorPalette();
    initializeSearch();
    initializeBuildingIcons();
    initializeQuickActions();
    initializeButtons();
    initializePanelToggle();
    
    // New showcase functions
    initializeShowcase();
    addShowcaseHoverPause();
    addShowcaseIntersectionObserver();
    addCreatorCardInteractions();
    addWebsiteMockupInteractions();
    
    showWelcomeMessage();
});

// Add showcase-specific CSS animations
const showcaseStyle = document.createElement('style');
showcaseStyle.textContent = `
    @keyframes showcaseSlideIn {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes showcasePulse {
        0%, 100% {
            transform: scale(1);
        }
        50% {
            transform: scale(1.05);
        }
    }
    
    .showcase-section.animate-in .showcase-title {
        animation: showcaseSlideIn 0.8s ease-out;
    }
    
    .showcase-section.animate-in .showcase-subtitle {
        animation: showcaseSlideIn 0.8s ease-out 0.2s both;
    }
    
    .showcase-section.animate-in .showcase-container {
        animation: showcaseSlideIn 0.8s ease-out 0.4s both;
    }
    
    .indicator.active {
        animation: showcasePulse 2s ease-in-out infinite;
    }
    
    .creator-avatar:hover {
        animation: showcasePulse 0.6s ease-in-out;
    }
    
    .mockup-btn:hover {
        animation: showcasePulse 0.4s ease-in-out;
    }
`;
document.head.appendChild(showcaseStyle);

console.log('🎨 Showcase functionality loaded successfully!');
