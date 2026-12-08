import 'dart:async';

import 'package:image_picker/image_picker.dart';

/// Wraps the platform image picker.
class MediaService {
  MediaService({ImagePicker? picker}) : _picker = picker ?? ImagePicker();

  final ImagePicker _picker;

  Future<XFile?> pickFromGallery({required double maxWidth}) {
    return _picker.pickImage(
      source: ImageSource.gallery,
      maxWidth: maxWidth,
      imageQuality: 82,
    );
  }
}
