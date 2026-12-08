import 'dart:async';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

import 'helpers/fake_network_images.dart';

/// Runs before every test file in this folder.
///
/// Network images and map tiles get a tiny transparent PNG instead of the
/// test binding's default HTTP 400. Tests therefore never reach the network
/// and never need to swallow image-loading exceptions, so any exception a
/// test sees is a real one.
Future<void> testExecutable(FutureOr<void> Function() testMain) async {
  // The binding installs its own HTTP override when it starts, so start it
  // first and then replace that override.
  TestWidgetsFlutterBinding.ensureInitialized();
  HttpOverrides.global = FakeNetworkImageOverrides();
  await testMain();
}
