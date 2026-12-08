part of '../main.dart';

String kwacha(int value) {
  final text = value.toString();
  final buffer = StringBuffer();
  for (var i = 0; i < text.length; i++) {
    final remaining = text.length - i;
    buffer.write(text[i]);
    if (remaining > 1 && remaining % 3 == 1) {
      buffer.write(',');
    }
  }
  return 'K$buffer';
}

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/// A date such as "01 Dec 2026".
String shortDate(DateTime date) =>
    '${date.day.toString().padLeft(2, '0')} '
    '${monthNames[date.month - 1].substring(0, 3)} ${date.year}';
