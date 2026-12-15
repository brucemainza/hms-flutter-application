import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/listings/domain/listing_type.dart';
import 'package:image_picker/image_picker.dart';

/// Shows a listing photo from the web or from the device.
class ListingImage extends StatefulWidget {
  const ListingImage(
    this.source, {
    super.key,
    this.width,
    this.height,
    this.fit = BoxFit.cover,
    this.fallback,
  });

  final String source;
  final double? width;
  final double? height;
  final BoxFit fit;
  final Widget? fallback;

  @override
  State<ListingImage> createState() => _ListingImageState();
}

class _ListingImageState extends State<ListingImage> {
  Future<Uint8List>? _bytes;

  bool get _isRemote => widget.source.startsWith('http');

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void didUpdateWidget(ListingImage oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.source != widget.source) _load();
  }

  void _load() {
    _bytes = _isRemote || widget.source.isEmpty
        ? null
        : XFile(widget.source).readAsBytes();
  }

  Widget get _fallback => SizedBox(
    width: widget.width,
    height: widget.height,
    child:
        widget.fallback ??
        const ColoredBox(
          color: brandTint,
          child: Center(
            child: Icon(Icons.home_work_outlined, color: brandPrimary),
          ),
        ),
  );

  @override
  Widget build(BuildContext context) {
    if (_isRemote) {
      return Image.network(
        widget.source,
        width: widget.width,
        height: widget.height,
        fit: widget.fit,
        errorBuilder: (_, _, _) => _fallback,
      );
    }
    if (_bytes == null) return _fallback;
    return FutureBuilder<Uint8List>(
      future: _bytes,
      builder: (context, snapshot) {
        final data = snapshot.data;
        if (data == null) return _fallback;
        return Image.memory(
          data,
          width: widget.width,
          height: widget.height,
          fit: widget.fit,
          errorBuilder: (_, _, _) => _fallback,
        );
      },
    );
  }
}

/// Small label saying whether a listing is boarding, for rent or for sale.
class ListingTypeBadge extends StatelessWidget {
  const ListingTypeBadge(this.type, {super.key});

  final ListingType type;

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        color: type == ListingType.sale ? brandAmber : brandDark,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        child: Text(
          type.badge,
          style: TextStyle(
            color: type == ListingType.sale ? brandDark : Colors.white,
            fontSize: 11,
            fontWeight: FontWeight.w800,
          ),
        ),
      ),
    );
  }
}
