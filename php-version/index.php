<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CoupleRestorer AI - PHP Version</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Inter', sans-serif; }
    </style>
</head>
<body class="bg-gray-50 text-gray-900">
    <header class="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div class="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
            <div class="flex items-center gap-2">
                <div class="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                </div>
                <h1 class="font-bold text-lg tracking-tight">CoupleRestorer AI</h1>
            </div>
            <div class="flex gap-4">
                <button onclick="setMode('restore')" class="text-sm font-medium hover:text-indigo-600">Restore</button>
                <button onclick="setMode('merge')" class="text-sm font-medium hover:text-indigo-600">Merge</button>
                <button onclick="setMode('enhance')" class="text-sm font-medium hover:text-indigo-600">Enhance</button>
                <button onclick="setMode('bg')" class="text-sm font-medium hover:text-indigo-600">Background</button>
            </div>
        </div>
    </header>

    <main class="max-w-5xl mx-auto px-6 py-12">
        <div class="grid lg:grid-cols-2 gap-12">
            <!-- Form Section -->
            <div class="space-y-8">
                <div class="space-y-2">
                    <h2 id="modeTitle" class="text-2xl font-bold">Restore Photo</h2>
                    <p id="modeDesc" class="text-gray-500 text-sm">Upload an old photo and reference faces.</p>
                </div>

                <form id="uploadForm" class="space-y-6">
                    <div id="primaryUpload" class="flex flex-col gap-2">
                        <label id="primaryLabel" class="text-xs font-bold uppercase text-gray-400">Old Photo</label>
                        <input type="file" id="photoInput" accept="image/*" class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100">
                    </div>

                    <div id="secondaryUpload" class="hidden flex flex-col gap-2">
                        <label id="secondaryLabel" class="text-xs font-bold uppercase text-gray-400">Secondary Photo</label>
                        <input type="file" id="photoInput2" accept="image/*" class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100">
                    </div>

                    <div id="refUpload" class="flex flex-col gap-2">
                        <label class="text-xs font-bold uppercase text-gray-400">Reference Photos (Clear Faces)</label>
                        <input type="file" id="refInput" accept="image/*" multiple class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100">
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div class="space-y-2">
                            <label class="text-xs font-bold uppercase text-gray-400">Era</label>
                            <select id="era" class="w-full p-2 rounded-lg border text-sm">
                                <option value="70s">1970s Retro</option>
                                <option value="80s">1980s Vintage</option>
                                <option value="grayscale">Grayscale</option>
                            </select>
                        </div>
                        <div class="space-y-2">
                            <label class="text-xs font-bold uppercase text-gray-400">Aspect Ratio</label>
                            <select id="aspectRatio" class="w-full p-2 rounded-lg border text-sm">
                                <option value="square">Square (1:1)</option>
                                <option value="portrait">Portrait (3:4)</option>
                                <option value="landscape">Landscape (4:3)</option>
                            </select>
                        </div>
                    </div>

                    <div class="space-y-3">
                        <label class="text-xs font-bold uppercase text-gray-400">Options</label>
                        <div class="grid grid-cols-2 gap-2">
                            <label class="flex items-center gap-2 text-xs"><input type="checkbox" id="smoothSkin"> Smooth Skin</label>
                            <label class="flex items-center gap-2 text-xs"><input type="checkbox" id="enhancePhoto"> Enhance Quality</label>
                            <label class="flex items-center gap-2 text-xs"><input type="checkbox" id="removeScratches"> Remove Scratches</label>
                            <label class="flex items-center gap-2 text-xs"><input type="checkbox" id="removeWatermark"> Remove Watermark</label>
                        </div>
                    </div>

                    <div id="bgOptions" class="hidden space-y-4">
                        <label class="text-xs font-bold uppercase text-gray-400">Background Type</label>
                        <div class="flex gap-2">
                            <button type="button" onclick="setBgType('classic')" class="flex-1 py-2 rounded-lg border text-sm font-medium bg-white hover:bg-gray-50">Classic</button>
                            <button type="button" onclick="setBgType('modern')" class="flex-1 py-2 rounded-lg border text-sm font-medium bg-white hover:bg-gray-50">Modern</button>
                            <button type="button" onclick="setBgType('color')" class="flex-1 py-2 rounded-lg border text-sm font-medium bg-white hover:bg-gray-50">Color</button>
                        </div>
                        <div id="colorPicker" class="hidden space-y-2">
                            <label class="text-xs font-bold uppercase text-gray-400">Choose Color</label>
                            <input type="color" id="bgColor" value="#FFFFFF" class="w-full h-10 rounded-lg cursor-pointer">
                        </div>
                    </div>

                    <button type="submit" id="submitBtn" class="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition-all">
                        Process Photo
                    </button>
                </form>
            </div>

            <!-- Result Section -->
            <div class="bg-gray-100 rounded-3xl p-8 flex flex-col items-center justify-center min-h-[400px]">
                <div id="resultContainer" class="w-full flex flex-col items-center justify-center text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" class="mb-4"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                    <p class="text-sm">Result will appear here</p>
                </div>
            </div>
        </div>
    </main>

    <script>
        let mode = 'restore';
        let bgType = 'classic';
        
        function setMode(newMode) {
            mode = newMode;
            const title = document.getElementById('modeTitle');
            const desc = document.getElementById('modeDesc');
            const refUpload = document.getElementById('refUpload');
            const secondaryUpload = document.getElementById('secondaryUpload');
            const bgOptions = document.getElementById('bgOptions');
            const primaryLabel = document.getElementById('primaryLabel');

            refUpload.classList.add('hidden');
            secondaryUpload.classList.add('hidden');
            bgOptions.classList.add('hidden');
            primaryLabel.innerText = 'Photo';

            if (mode === 'restore') {
                title.innerText = 'Restore Photo';
                desc.innerText = 'Upload an old photo and reference faces.';
                refUpload.classList.remove('hidden');
                primaryLabel.innerText = 'Old Photo';
            } else if (mode === 'merge') {
                title.innerText = 'Merge to Couple';
                desc.innerText = 'Merge two people into one portrait.';
                secondaryUpload.classList.remove('hidden');
                primaryLabel.innerText = 'Male Photo';
                document.getElementById('secondaryLabel').innerText = 'Female Photo';
            } else if (mode === 'enhance') {
                title.innerText = 'HD Enhancer';
                desc.innerText = 'Upscale and sharpen your photos.';
            } else if (mode === 'bg') {
                title.innerText = 'Change Background';
                desc.innerText = 'Swap the background of your photo.';
                bgOptions.classList.remove('hidden');
            }
        }

        function setBgType(type) {
            bgType = type;
            document.getElementById('colorPicker').classList.toggle('hidden', type !== 'color');
        }

        async function toBase64(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => resolve(reader.result);
                reader.onerror = error => reject(error);
            });
        }

        document.getElementById('uploadForm').onsubmit = async (e) => {
            e.preventDefault();
            const photo1 = document.getElementById('photoInput').files[0];
            if (!photo1) return alert('Please select a photo');

            const btn = document.getElementById('submitBtn');
            btn.disabled = true;
            btn.innerText = 'Processing...';

            try {
                const options = {
                    era: document.getElementById('era').value,
                    aspectRatio: document.getElementById('aspectRatio').value,
                    smoothSkin: document.getElementById('smoothSkin').checked,
                    enhancePhoto: document.getElementById('enhancePhoto').checked,
                    removeScratches: document.getElementById('removeScratches').checked,
                    removeWatermark: document.getElementById('removeWatermark').checked,
                    backgroundType: bgType,
                    backgroundColor: document.getElementById('bgColor').value
                };

                let body = { action: '', options };

                if (mode === 'restore') {
                    body.action = 'restorePhoto';
                    body.photo = await toBase64(photo1);
                    const refs = document.getElementById('refInput').files;
                    body.references = await Promise.all(Array.from(refs).map(f => toBase64(f)));
                } else if (mode === 'merge') {
                    body.action = 'mergeToCouple';
                    body.photo1 = await toBase64(photo1);
                    const photo2 = document.getElementById('photoInput2').files[0];
                    if (!photo2) throw new Exception("Select second photo");
                    body.photo2 = await toBase64(photo2);
                } else if (mode === 'enhance') {
                    body.action = 'enhancePhotoHD';
                    body.photo = await toBase64(photo1);
                } else if (mode === 'bg') {
                    body.action = 'swapBackground';
                    body.photo = await toBase64(photo1);
                }

                const response = await fetch('api.php', {
                    method: 'POST',
                    body: JSON.stringify(body)
                });
                
                const data = await response.json();
                if (data.image) {
                    document.getElementById('resultContainer').innerHTML = `
                        <img src="${data.image}" class="w-full rounded-2xl shadow-2xl mb-4">
                        <a href="${data.image}" download="result.png" class="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold">Download Result</a>
                    `;
                } else {
                    alert(data.error || 'Something went wrong');
                }
            } catch (err) {
                alert('Error: ' + err.message);
            } finally {
                btn.disabled = false;
                btn.innerText = 'Process Photo';
            }
        };
    </script>
</body>
</html>
