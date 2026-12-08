import 'package:flutter/material.dart';
import 'package:hms/app/dependencies.dart';
import 'package:hms/app/hms_app.dart';
import 'package:hms/core/config/app_config.dart';
import 'package:hms/core/logging/logging.dart';
import 'package:logging/logging.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  configureLogging();
  installErrorHandlers(LoggingCrashReporter());

  // Read the build settings, and refuse to start with unsafe ones, such as
  // a production build with demo features switched on.
  final config = AppConfig.fromEnvironment()..validate();
  Logger('main').info('Starting with $config');

  runApp(HmsApp(dependencies: AppDependencies.create(config: config)));
}
