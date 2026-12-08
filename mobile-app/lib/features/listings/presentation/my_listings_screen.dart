import 'dart:async';

import 'package:flutter/material.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/presentation/my_listings_viewmodel.dart';
import 'package:hms/shared/widgets/app_chrome.dart';
import 'package:hms/shared/widgets/listing_image.dart';
import 'package:provider/provider.dart';

/// The "Properties" tab: everything the user has listed.
class MyListingsScreen extends StatefulWidget {
  const MyListingsScreen({super.key});

  @override
  State<MyListingsScreen> createState() => _MyListingsScreenState();
}

class _MyListingsScreenState extends State<MyListingsScreen> {
  late final viewModel = MyListingsViewModel(listings: context.read());

  @override
  void initState() {
    super.initState();
    viewModel.addListener(_onViewModelChanged);
  }

  void _onViewModelChanged() {
    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    viewModel.removeListener(_onViewModelChanged);
    viewModel.dispose();
    super.dispose();
  }

  Future<void> _confirmRemove(House listing) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: const Text('Remove this listing?'),
        content: Text('"${listing.name}" will no longer be shown.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext, false),
            child: const Text('Keep'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(dialogContext, true),
            child: const Text('Remove'),
          ),
        ],
      ),
    );
    if (confirmed == true) await viewModel.remove(listing);
  }

  @override
  Widget build(BuildContext context) {
    final listings = viewModel.listings;
    return Scaffold(
      appBar: AppBar(
        automaticallyImplyLeading: false,
        title: const Text('My Properties'),
      ),
      bottomNavigationBar: const HmsBottomNavigationDock(
        current: HmsTab.properties,
      ),
      floatingActionButton: const AddListingFab(),
      body: listings.isEmpty
          ? const _NoListings()
          : ListView.separated(
              padding: const EdgeInsets.fromLTRB(
                16,
                16,
                16,
                AddListingFab.clearance,
              ),
              itemCount: listings.length,
              separatorBuilder: (_, _) => const SizedBox(height: 12),
              itemBuilder: (context, index) {
                final listing = listings[index];
                return _MyListingCard(
                  listing: listing,
                  onTap: () => Navigator.pushNamed(
                    context,
                    Routes.houseDetail,
                    arguments: listing,
                  ),
                  onRemove: () => _confirmRemove(listing),
                );
              },
            ),
    );
  }
}

class _NoListings extends StatelessWidget {
  const _NoListings();

  @override
  Widget build(BuildContext context) {
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(
              Icons.add_home_work_outlined,
              color: brandPrimary,
              size: 64,
            ),
            const SizedBox(height: 16),
            const Text(
              'No properties listed yet',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.w800,
                color: brandDark,
              ),
            ),
            const SizedBox(height: 8),
            const Text(
              'List a boarding house, a rental or a house for sale.',
              textAlign: TextAlign.center,
              style: TextStyle(color: grayText),
            ),
            const SizedBox(height: 20),
            ElevatedButton(
              onPressed: () => Navigator.pushNamed(context, Routes.addListing),
              child: const Text('Add a property'),
            ),
          ],
        ),
      ),
    );
  }
}

class _MyListingCard extends StatelessWidget {
  const _MyListingCard({
    required this.listing,
    required this.onTap,
    required this.onRemove,
  });

  final House listing;
  final VoidCallback onTap;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.white,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: borderGray),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(10),
          child: Row(
            children: [
              ClipRRect(
                borderRadius: BorderRadius.circular(12),
                child: ListingImage(listing.imageUrl, width: 92, height: 92),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    ListingTypeBadge(listing.type),
                    const SizedBox(height: 6),
                    Text(
                      listing.name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontWeight: FontWeight.w800,
                        color: brandDark,
                      ),
                    ),
                    Text(
                      listing.location,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(color: grayText, fontSize: 12),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      listing.priceLabel,
                      style: const TextStyle(
                        color: mintGreen,
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                  ],
                ),
              ),
              IconButton(
                tooltip: 'Remove listing',
                onPressed: onRemove,
                icon: const Icon(Icons.delete_outline, color: grayText),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
