<?php
require_once 'config.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['error' => 'Invalid request method']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$action = $input['action'] ?? '';
$options = $input['options'] ?? [];

try {
    $payload = [];
    $era = $options['era'] ?? '70s';
    $style = $options['style'] ?? 'Classic Portrait';
    $aspectRatio = $options['aspectRatio'] ?? 'square';
    $size = $options['size'] ?? 'half';

    $eraDesc = [
        '70s' => "1970s retro photo with a warm color theme and subtle film texture",
        '80s' => "1980s vintage photo with slightly more vibrant colors and typical 80s film stock look",
        'grayscale' => "classic black and white grayscale photo with rich contrast and silver-halide film texture",
    ][$era];

    $optionsText = "";
    if ($options['removeBeard'] ?? false) $optionsText .= "- REMOVE any beards from the faces.\n";
    if ($options['removeMustache'] ?? false) $optionsText .= "- REMOVE any mustaches from the faces.\n";
    if ($options['smoothSkin'] ?? false) $optionsText .= "- Apply skin smoothing and tuning to the faces.\n";
    if ($options['removeWatermark'] ?? false) $optionsText .= "- REMOVE any watermarks, text, or distracting details.\n";
    if ($options['enhancePhoto'] ?? false) $optionsText .= "- ENHANCE the overall photo quality, sharpness, and clarity.\n";
    if ($options['removeScratches'] ?? false) $optionsText .= "- REMOVE any scratches, dust, or physical damage.\n";

    if ($action === 'swapBackground') {
        $photoBase64 = $input['photo'];
        $backgroundDesc = $options['background'] ?? 'Classic Studio';
        if (($options['backgroundType'] ?? '') === 'color') {
            $backgroundDesc = "a solid " . ($options['backgroundColor'] ?? '#FFFFFF') . " color background";
        } else if (($options['backgroundType'] ?? '') === 'modern') {
            $backgroundDesc = "a modern, high-definition " . ($options['background'] ?? 'Classic Studio') . " background";
        }
        
        $prompt = "Replace background with $backgroundDesc. Keep people identical. Style: $eraDesc. Faces must be 100% identical to source.";
        $payload = [
            "contents" => [[
                "parts" => [
                    ["inline_data" => ["mime_type" => "image/png", "data" => explode(',', $photoBase64)[1]]],
                    ["text" => $prompt]
                ]
            ]]
        ];
    } else if ($action === 'restorePhoto') {
        $oldPhoto = $input['photo'];
        $refPhotos = $input['references'] ?? [];
        $parts = [["inline_data" => ["mime_type" => "image/png", "data" => explode(',', $oldPhoto)[1]]]];
        foreach ($refPhotos as $ref) {
            $parts[] = ["inline_data" => ["mime_type" => "image/png", "data" => explode(',', $ref)[1]]];
        }
        $prompt = "Restore the first photo using facial details from subsequent reference photos. Style: $eraDesc. $optionsText";
        $parts[] = ["text" => $prompt];
        $payload = ["contents" => [["parts" => $parts]]];
    } else if ($action === 'mergeToCouple') {
        $photo1 = $input['photo1'];
        $photo2 = $input['photo2'];
        $prompt = "Merge these two people into a single couple portrait. Male on left, female on right. Background: " . ($options['background'] ?? 'Classic Studio') . ". Style: $eraDesc. $optionsText";
        $payload = [
            "contents" => [[
                "parts" => [
                    ["inline_data" => ["mime_type" => "image/png", "data" => explode(',', $photo1)[1]]],
                    ["inline_data" => ["mime_type" => "image/png", "data" => explode(',', $photo2)[1]]],
                    ["text" => $prompt]
                ]
            ]]
        ];
    } else if ($action === 'enhancePhotoHD') {
        $photo = $input['photo'];
        $prompt = "Enhance this photo to Full HD. Improve sharpness and clarity. Style: $eraDesc. $optionsText";
        $payload = [
            "contents" => [[
                "parts" => [
                    ["inline_data" => ["mime_type" => "image/png", "data" => explode(',', $photo)[1]]],
                    ["text" => $prompt]
                ]
            ]]
        ];
    }

    $result = callGemini($payload);
    
    if (isset($result['candidates'][0]['content']['parts'])) {
        foreach ($result['candidates'][0]['content']['parts'] as $part) {
            if (isset($part['inline_data'])) {
                echo json_encode(['image' => 'data:image/png;base64,' . $part['inline_data']['data']]);
                exit;
            }
        }
    }
    
    throw new Exception("No image generated");

} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
?>
