import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/shared/widgets/app_chrome.dart';
import 'package:hms/shared/widgets/typing_hint.dart';

String typedWord(WidgetTester tester) =>
    tester.widget<Text>(find.byKey(const ValueKey('typing-hint-word'))).data!;

Future<void> pumpFor(WidgetTester tester, Duration total) async {
  const step = Duration(milliseconds: 20);
  for (var t = Duration.zero; t < total; t += step) {
    await tester.pump(step);
  }
}

void main() {
  testWidgets('types each word letter by letter, then the next', (
    tester,
  ) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(body: TypingHint(words: ['home', 'town'])),
      ),
    );
    expect(find.text('Search '), findsOneWidget);
    expect(typedWord(tester), '');

    // Letters arrive one at a time, never all at once.
    final seen = <String>[];
    for (var i = 0; i < 80 && typedWord(tester) != 'home'; i++) {
      await tester.pump(const Duration(milliseconds: 20));
      if (typedWord(tester).isNotEmpty &&
          (seen.isEmpty || seen.last != typedWord(tester))) {
        seen.add(typedWord(tester));
      }
    }
    expect(seen, ['h', 'ho', 'hom', 'home']);

    // Held for a moment, then backspaced and replaced by the next word.
    await pumpFor(tester, TypingHint.hold - const Duration(milliseconds: 100));
    expect(typedWord(tester), 'home');
    await pumpFor(tester, const Duration(milliseconds: 600));
    expect(typedWord(tester), isEmpty);
    await pumpFor(tester, const Duration(milliseconds: 1200));
    expect(typedWord(tester), 'town');

    await tester.pumpWidget(const SizedBox.shrink());
  });

  testWidgets('typing is uneven, like a person', (tester) async {
    final delays = {
      for (var i = 0; i < 'boarding house'.length; i++)
        TypingHint.typeDelay('boarding house', i),
    };
    expect(delays.length, greaterThan(2));
    expect(
      TypingHint.typeDelay('boarding house', 9),
      greaterThan(TypingHint.typeDelay('boarding house', 8)),
      reason: 'a pause after the space',
    );
  });

  testWidgets('the cursor blinks only while a word is held', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(body: TypingHint(words: ['town'])),
      ),
    );
    Color cursor() {
      final box = tester.widgetList<DecoratedBox>(
        find.descendant(
          of: find.byType(TypingHint),
          matching: find.byType(DecoratedBox),
        ),
      );
      return (box.last.decoration as BoxDecoration).color!;
    }

    await pumpFor(tester, const Duration(milliseconds: 700));
    expect(typedWord(tester), 'town');
    final shades = <Color>{};
    for (var i = 0; i < 6; i++) {
      await pumpFor(tester, const Duration(milliseconds: 260));
      shades.add(cursor());
    }
    expect(shades, containsAll([brandPrimary, Colors.transparent]));
    await tester.pumpWidget(const SizedBox.shrink());
  });

  testWidgets('it never keeps the screen redrawing every frame', (
    tester,
  ) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(body: TypingHint(words: ['home'])),
      ),
    );
    await pumpFor(tester, const Duration(seconds: 1));
    // Between letters nothing is animating, so no frame is pending.
    await tester.pump(const Duration(milliseconds: 1));
    expect(tester.binding.hasScheduledFrame, isFalse);
    await tester.pumpWidget(const SizedBox.shrink());
  });

  testWidgets('a narrow field drops "Search " instead of cutting off', (
    tester,
  ) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(
          body: Center(
            child: SizedBox(
              width: 90,
              child: TypingHint(words: ['boarding house']),
            ),
          ),
        ),
      ),
    );
    await pumpFor(tester, const Duration(milliseconds: 300));
    expect(find.text('Search '), findsNothing);
    expect(typedWord(tester), startsWith('B'));
    expect(tester.takeException(), isNull, reason: 'no overflow');
    await tester.pumpWidget(const SizedBox.shrink());
  });

  testWidgets('the placeholder hides once something is typed', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: CompactSearchField())),
    );
    expect(find.byType(TypingHint), findsOneWidget);

    await tester.enterText(find.byType(TextField), 'Kabulonga');
    await tester.pump();
    expect(find.byType(TypingHint), findsNothing);

    await tester.enterText(find.byType(TextField), '');
    await tester.pump();
    expect(find.byType(TypingHint), findsOneWidget);
    await tester.pumpWidget(const SizedBox.shrink());
  });
}
