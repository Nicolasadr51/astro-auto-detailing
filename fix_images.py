import os

UPLOAD_DIR = 'public/upload'

count = 0
for filename in os.listdir(UPLOAD_DIR):
    source_path = os.path.join(UPLOAD_DIR, filename)
    target = None
    
    if filename.endswith('.jpg.q60.webp'):
        target = filename.replace('.jpg.q60.webp', '.webp')
    elif filename.endswith('.png.q60.webp'):
        target = filename.replace('.png.q60.webp', '.webp')
    elif filename.endswith('.jpeg.q60.webp'):
        target = filename.replace('.jpeg.q60.webp', '.webp')
        
    if target:
        target_path = os.path.join(UPLOAD_DIR, target)
        if not os.path.exists(target_path):
            try:
                os.symlink(filename, target_path)
                count += 1
                if count % 100 == 0:
                    print(f"Created {count} links...")
            except OSError as e:
                print(f"Error linking {target}: {e}")

print(f"Finished. Created {count} symlinks.")
