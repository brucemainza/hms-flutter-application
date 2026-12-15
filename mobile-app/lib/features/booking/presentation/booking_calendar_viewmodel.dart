import 'package:hms/core/presentation/base_viewmodel.dart';

class BookingCalendarViewModel extends BaseViewModel {
  BookingCalendarViewModel({DateTime? initialDate})
    : _selectedDate = initialDate ?? DateTime(2026, 12, 1);

  DateTime _selectedDate;
  late DateTime _visibleMonth = DateTime(
    _selectedDate.year,
    _selectedDate.month,
  );

  DateTime get selectedDate => _selectedDate;
  DateTime get visibleMonth => _visibleMonth;

  void changeMonth(int offset) {
    _visibleMonth = DateTime(_visibleMonth.year, _visibleMonth.month + offset);
    notify();
  }

  /// Selects a day tapped in the visible month.
  void selectDay(DateTime date) {
    _selectedDate = date;
    notify();
  }

  /// Selects a date from the date picker and shows its month.
  void jumpTo(DateTime date) {
    _selectedDate = date;
    _visibleMonth = DateTime(date.year, date.month);
    notify();
  }
}

class MobileMoneyViewModel extends BaseViewModel {
  String _provider = 'Airtel Money';

  String get provider => _provider;
  List<String> get providers => const [
    'MTN Money',
    'Airtel Money',
    'Zamtel Kwacha',
  ];

  void selectProvider(String value) {
    _provider = value;
    notify();
  }
}
