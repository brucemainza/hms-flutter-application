import 'package:flutter_test/flutter_test.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/listings/data/in_memory_listing_repository.dart';
import 'package:hms/features/listings/data/mock_data.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/domain/listing_type.dart';

House pinned(String name) => House(
  name: name,
  location: 'Chelstone, Lusaka',
  price: 2000,
  rating: 0,
  availableSpaces: 1,
  accent: brandPrimary,
  amenities: const [],
  imageUrls: const [],
  type: ListingType.rental,
);

void main() {
  late InMemoryListingRepository listings;
  var changes = 0;

  setUp(() {
    listings = InMemoryListingRepository(latency: Duration.zero);
    changes = 0;
    listings.changes.addListener(() => changes++);
  });
  tearDown(() => listings.dispose());

  test('starts with the sample listings', () async {
    final result = await listings.fetchAll();
    expect(result.valueOrNull, sampleListings);
  });

  test('a published listing comes first and is announced', () async {
    final flat = pinned('Pinned flat');

    final result = await listings.publish(flat);

    expect(result.valueOrNull, flat);
    expect(listings.all.first, flat);
    expect(listings.all, hasLength(sampleListings.length + 1));
    expect(changes, 1);
  });

  test('removing a published listing is announced; samples stay', () async {
    final flat = pinned('Pinned flat');
    await listings.publish(flat);

    await listings.remove(flat);
    await listings.remove(sampleListings.first);

    expect(listings.all, sampleListings);
    expect(changes, 2);
  });

  test('the list handed out cannot be changed', () {
    expect(() => listings.all.add(pinned('Sneaky')), throwsUnsupportedError);
  });

  test('each repository has its own listings', () async {
    await listings.publish(pinned('Mine'));
    final other = InMemoryListingRepository(latency: Duration.zero);
    addTearDown(other.dispose);

    expect(other.all, sampleListings);
  });
}
