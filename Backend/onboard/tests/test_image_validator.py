from django.test import TestCase, override_settings
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.exceptions import ValidationError
from onboard.validators import validate_image
from django.conf import settings
from io import BytesIO
from PIL import Image

def make_png_bytes():
    buf = BytesIO()
    img = Image.new('RGB', (1, 1), color=(255, 0, 0))
    img.save(buf, format='PNG')
    return buf.getvalue()

class ImageValidatorTests(TestCase):
    def test_reject_non_image_mimetype(self):
        f = SimpleUploadedFile("file.txt", b"Not an image", content_type="text/plain")
        with self.assertRaises(ValidationError):
            validate_image(f)

    def test_reject_oversized_image(self):
        # create a file slightly larger than MAX_IMAGE_SIZE_MB
        big = b"\xff\xd8" + b"0" * (settings.MAX_IMAGE_SIZE_MB + 1)
        f = SimpleUploadedFile("big.jpg", big, content_type="image/jpeg")
        with self.assertRaises(ValidationError):
            validate_image(f)

    def test_accept_generated_png(self):
        png = make_png_bytes()
        f = SimpleUploadedFile("small.png", png, content_type="image/png")
        try:
            validate_image(f)  # should not raise
        except ValidationError as e:
            self.fail(f"validate_image() raised ValidationError unexpectedly: {e}")