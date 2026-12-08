import 'dart:async';

import 'package:flutter/material.dart';
import 'package:hms/core/app_constants.dart';

/// A placeholder that looks as if someone is typing it: "Search " stays, and
/// each word after it is typed letter by letter, held with a blinking cursor,
/// backspaced, and replaced by the next word.
///
/// In a narrow field (the collapsed home header) the prefix is dropped and
/// the word is capitalised, so "Search boarding house" becomes
/// "Boarding house" instead of being cut off.
///
/// Driven by plain timers, so it only redraws when a letter or the cursor
/// changes (about ten times a second while typing, twice while holding) and
/// never keeps the screen redrawing every frame.
class TypingHint extends StatefulWidget {
  const TypingHint({
    super.key,
    this.prefix = 'Search ',
    required this.words,
    this.style = const TextStyle(
      color: Colors.black54,
      fontSize: 16,
      fontWeight: FontWeight.w500,
    ),
    this.cursorColor = brandPrimary,
  });

  final String prefix;
  final List<String> words;
  final TextStyle style;
  final Color cursorColor;

  /// How long a finished word stays before it is deleted.
  static const hold = Duration(milliseconds: 1600);
  static const _deleteDelay = Duration(milliseconds: 45);
  static const _nextWordDelay = Duration(milliseconds: 380);
  static const _blink = Duration(milliseconds: 530);

  /// Time before letter [index] of [word] appears. Uneven on purpose, like a
  /// person: a little slower after a space, varying from letter to letter.
  static Duration typeDelay(String word, int index) {
    final wobble = (index * 37 + word.length * 11) % 5 * 14;
    final afterSpace = index > 0 && word[index - 1] == ' ' ? 90 : 0;
    return Duration(milliseconds: 70 + wobble + afterSpace);
  }

  @override
  State<TypingHint> createState() => _TypingHintState();
}

class _TypingHintState extends State<TypingHint> {
  Timer? _step;
  Timer? _blinkTimer;
  int _word = 0;
  int _letters = 0;
  bool _deleting = false;
  bool _cursorOn = true;

  // Read from the widget tree in didChangeDependencies, so timer callbacks
  // never look anything up (the element may already be deactivated then).
  bool _paused = false;
  bool _reduceMotion = false;

  // Measured once per text scale: the prefix, and the longest word.
  double _prefixWidth = 0;
  double _longestWordWidth = 0;

  String get _current => widget.words[_word];

  TextStyle get _wordStyle => widget.style.copyWith(
    color: brandDark.withValues(alpha: 0.8),
    fontWeight: FontWeight.w600,
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _paused = !TickerMode.valuesOf(context).enabled;
    _reduceMotion = MediaQuery.disableAnimationsOf(context);
    final scaler = MediaQuery.textScalerOf(context);
    final direction = Directionality.of(context);
    double measure(String text, TextStyle style) {
      final painter = TextPainter(
        text: TextSpan(text: text, style: style),
        maxLines: 1,
        textScaler: scaler,
        textDirection: direction,
      )..layout();
      final width = painter.width;
      painter.dispose();
      return width;
    }

    _prefixWidth = measure(widget.prefix, widget.style);
    _longestWordWidth = 0;
    for (final word in widget.words) {
      final width = measure(_capitalised(word), _wordStyle);
      if (width > _longestWordWidth) _longestWordWidth = width;
    }
  }

  static String _capitalised(String word) =>
      word.isEmpty ? word : word[0].toUpperCase() + word.substring(1);

  @override
  void initState() {
    super.initState();
    _schedule(TypingHint.typeDelay(_current, 0));
  }

  @override
  void dispose() {
    _step?.cancel();
    _blinkTimer?.cancel();
    super.dispose();
  }

  void _schedule(Duration delay) {
    _step?.cancel();
    _step = Timer(delay, _advance);
  }

  void _advance() {
    if (!mounted) return;
    // Wait while another screen covers this one.
    if (_paused) {
      _schedule(const Duration(milliseconds: 500));
      return;
    }
    if (_reduceMotion) {
      // No typing: just show each whole word in turn.
      setState(() {
        _word = (_word + 1) % widget.words.length;
        _letters = _current.length;
      });
      _schedule(TypingHint.hold * 1.5);
      return;
    }
    if (!_deleting) {
      if (_letters < _current.length) {
        _type(1);
        _schedule(TypingHint.typeDelay(_current, _letters));
      } else {
        // Whole word shown: hold it with a blinking cursor.
        _deleting = true;
        _startBlinking();
        _schedule(TypingHint.hold);
      }
    } else if (_letters > 0) {
      _stopBlinking();
      _type(-1);
      _schedule(TypingHint._deleteDelay);
    } else {
      _deleting = false;
      setState(() => _word = (_word + 1) % widget.words.length);
      _schedule(TypingHint._nextWordDelay);
    }
  }

  void _type(int change) {
    setState(() {
      _letters += change;
      _cursorOn = true;
    });
  }

  void _startBlinking() {
    _blinkTimer?.cancel();
    _blinkTimer = Timer.periodic(TypingHint._blink, (_) {
      if (mounted) setState(() => _cursorOn = !_cursorOn);
    });
  }

  void _stopBlinking() {
    _blinkTimer?.cancel();
    _blinkTimer = null;
  }

  @override
  Widget build(BuildContext context) {
    final height = (widget.style.fontSize ?? 16) * 1.15;
    return ExcludeSemantics(
      child: LayoutBuilder(
        builder: (context, constraints) {
          // Keep "Search " only if the longest phrase fits beside it.
          final withPrefix =
              _prefixWidth + _longestWordWidth + 4 <= constraints.maxWidth;
          final word = withPrefix ? _current : _capitalised(_current);
          return Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (withPrefix) Text(widget.prefix, style: widget.style),
              Flexible(
                child: Text(
                  word.substring(0, _letters),
                  key: const ValueKey('typing-hint-word'),
                  maxLines: 1,
                  overflow: TextOverflow.clip,
                  softWrap: false,
                  style: _wordStyle,
                ),
              ),
              const SizedBox(width: 1),
              // The cursor: solid while typing, blinking while a word is held.
              SizedBox(
                width: 2,
                height: height,
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    color: _cursorOn ? widget.cursorColor : Colors.transparent,
                    borderRadius: BorderRadius.circular(1),
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}
