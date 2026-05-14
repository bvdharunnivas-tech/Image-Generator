document.addEventListener('DOMContentLoaded', () => {
    const promptInput = document.getElementById('promptInput');
    const generateBtn = document.getElementById('generateBtn');
    const resultSection = document.getElementById('resultSection');
    const aspectRatioSelect = document.getElementById('aspectRatio');
    const styleSelect = document.getElementById('imageStyle');

    let isGenerating = false;

    // Load history from localStorage
    let history = JSON.parse(localStorage.getItem('imageHistory')) || [];

    const updateHistory = (prompt, url, ratio) => {
        history.unshift({ prompt, url, ratio, date: new Date().toISOString() });
        if (history.length > 10) history.pop();
        localStorage.setItem('imageHistory', JSON.stringify(history));
    };

    const createImageCard = (url, prompt, ratio, isNew = true) => {
        const card = document.createElement('div');
        card.className = 'image-card';
        if (!isNew) card.style.animationDelay = '0.1s';

        const container = document.createElement('div');
        container.className = `image-container ${ratio}`;
        
        // Add a local loader for each card
        const loader = document.createElement('div');
        loader.className = 'loader-container';
        loader.innerHTML = '<div class="loader"></div>';
        container.appendChild(loader);

        const img = document.createElement('img');
        img.src = url;
        img.alt = prompt;
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.crossOrigin = 'anonymous';
        img.style.display = 'none'; // Hide until loaded

        img.onload = () => {
            loader.remove();
            img.style.display = 'block';
        };

        img.onerror = () => {
            loader.innerHTML = '<p style="color: var(--text-secondary); font-size: 0.9rem; padding: 1rem; text-align: center;">Failed to load image</p>';
        };

        const overlay = document.createElement('div');
        overlay.className = 'image-overlay';
        
        const info = document.createElement('div');
        info.className = 'image-info';
        info.innerHTML = `<p style="font-size: 0.8rem; color: #fff; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px;">${prompt}</p>`;

        const actions = document.createElement('div');
        actions.className = 'image-actions';
        
        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'action-btn';
        downloadBtn.innerHTML = '<i class="fas fa-download"></i>';
        downloadBtn.title = 'Download Image';
        downloadBtn.onclick = () => downloadImage(url, prompt);

        const shareBtn = document.createElement('button');
        shareBtn.className = 'action-btn';
        shareBtn.innerHTML = '<i class="fas fa-share-nodes"></i>';
        shareBtn.title = 'Copy Link';
        shareBtn.onclick = () => {
            navigator.clipboard.writeText(url);
            alert('Link copied to clipboard!');
        };

        actions.appendChild(downloadBtn);
        actions.appendChild(shareBtn);
        overlay.appendChild(info);
        overlay.appendChild(actions);
        container.appendChild(img);
        container.appendChild(overlay);
        card.appendChild(container);

        if (isNew) {
            resultSection.prepend(card);
        } else {
            resultSection.appendChild(card);
        }
    };

    const downloadImage = async (url, prompt) => {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = `${prompt.substring(0, 20).replace(/\s+/g, '_')}_vision.jpg`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(blobUrl);
        } catch (error) {
            console.error('Download failed:', error);
            alert('Failed to download image.');
        }
    };

    const generateImage = async () => {
        const prompt = promptInput.value.trim();
        if (!prompt || isGenerating) return;

        isGenerating = true;
        generateBtn.disabled = true;
        generateBtn.innerHTML = '<span>Generating...</span><div class="loader-small"></div>';

        const ratio = aspectRatioSelect.value;
        const style = styleSelect.value;
        
        let width = 1024;
        let height = 1024;

        if (ratio === 'landscape') { width = 1280; height = 720; }
        else if (ratio === 'portrait') { width = 768; height = 1024; }

        const fullPrompt = style ? `${prompt}, ${style} style, high quality, masterpiece, 8k` : prompt;
        const seed = Math.floor(Math.random() * 1000000);
        // Using 'turbo' for faster results and better reliability
        const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=${width}&height=${height}&seed=${seed}&nologo=true&model=turbo`;

        try {
            createImageCard(imageUrl, prompt, ratio);
            updateHistory(prompt, imageUrl, ratio);
        } catch (error) {
            console.error('Generation UI error:', error);
        } finally {
            // Small delay to make it feel "premium"
            setTimeout(() => {
                isGenerating = false;
                generateBtn.disabled = false;
                generateBtn.innerHTML = '<span>Generate</span><i class="fas fa-arrow-right"></i>';
            }, 1000);
        }
    };

    generateBtn.addEventListener('click', generateImage);
    promptInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') generateImage();
    });

    // Load initial history
    if (history.length > 0) {
        history.forEach(item => createImageCard(item.url, item.prompt, item.ratio, false));
    }

    // Add CSS for small loader
    const style = document.createElement('style');
    style.textContent = `
        .loader-small {
            width: 18px;
            height: 18px;
            border: 2px solid rgba(255,255,255,0.3);
            border-top-color: #fff;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
        }
    `;
    document.head.appendChild(style);
});
