from django.conf import settings
from django.core.exceptions import ValidationError
from PIL import Image

ALLOWED_IMAGE_FORMATS = getattr(settings, 'ALLOWED_IMAGE_FORMATS', ['image/jpeg', 'image/png'])
MAX_IMAGE_SIZE_MB = getattr(settings, 'MAX_IMAGE_SIZE_MB', 5 * 1024 * 1024)  # 5 MB

def validate_image(file):
    """
    Validate the uploaded image file, size and actual image integrity via Pillow.
    """

    if not file:
        return
    
    # size check
    try:
        size = file.size
    except Exception:
        # some file-like objects may not have size attribute
        size = None
    if size is not None and size > MAX_IMAGE_SIZE_MB:
        raise ValidationError(f"Image size should not exceed {MAX_IMAGE_SIZE_MB / (1024 * 1024)} MB.")
    
    # content type check (if available)
    content_type = getattr(file, 'content_type', None)
    if content_type and content_type not in ALLOWED_IMAGE_FORMATS:
        raise ValidationError("Unsupported image format.")
    
    # verify image integrity using Pillow
    try:
        file.seek(0)
        Image.open(file).verify()
    except Exception:
        raise ValidationError("Upload a valid image. The file you uploaded was either not an image or a corrupted image.")
    finally:
        try:
            file.seek(0)
        except Exception:
            pass