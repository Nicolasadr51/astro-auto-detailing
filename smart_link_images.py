import re
import os

UPLOAD_DIR = 'public/upload'
SRC_FILES = ['src/pages/index.astro', 'src/layouts/BaseLayout.astro']

files_in_upload = os.listdir(UPLOAD_DIR)

# Map IDs to filenames
id_map = {}
for f in files_in_upload:
    # Find all sequences of digits
    nums = re.findall(r'\d+', f)
    if nums:
        # Use the LAST number sequence as the ID (common pattern)
        # e.g. name-1234.jpg -> 1234
        file_id = nums[-1]
        # Skip q60 if it's the last number (e.g. .jpg.q60.webp)
        if file_id == '60' and f.endswith('.q60.webp') and len(nums) > 1:
            file_id = nums[-2]
            
        if file_id not in id_map:
            id_map[file_id] = []
        id_map[file_id].append(f)

for src_file in SRC_FILES:
    if not os.path.exists(src_file): continue
    
    print(f"Scanning {src_file}...")
    with open(src_file, 'r') as f:
        content = f.read()

    # Find requested images
    matches = re.findall(r'/upload/([\w\-\.]+\.(?:webp|jpg|png))', content)
    
    for requested_file in matches:
        full_path = os.path.join(UPLOAD_DIR, requested_file)
        if os.path.exists(full_path):
            continue
        
        # Missing
        nums = re.findall(r'\d+', requested_file)
        if not nums:
            print(f"  Missing (no ID): {requested_file}")
            continue
            
        file_id = nums[-1]
        # Start matching
        candidates = id_map.get(file_id, [])
        
        # Filter candidates: Prefer .webp, then .jpg.q60.webp
        # Also prefer name similarity?
        
        target = None
        if len(candidates) == 1:
            target = candidates[0]
        elif len(candidates) > 1:
            # Ambiguous. Try to match valid extensions.
            # print(f"  Ambiguous for {requested_file} (ID {file_id}): {candidates}")
            # Heuristic: Pick the one that contains the most parts of the requested name?
            # Or simply the first one?
            target = candidates[0] # Naive
            
        if target:
            # Check if target is same as requested (prevent circular)
            if target == requested_file:
                continue
                
            print(f"  Linking {requested_file} -> {target}")
            try:
                os.symlink(target, full_path)
            except OSError as e:
                print(f"    Error: {e}")
        else:
            print(f"  No candidate for {requested_file} (ID {file_id})")
