import 'package:flutter/material.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/shared/widgets/typing_hint.dart';

class HmsAppBar extends StatelessWidget implements PreferredSizeWidget {
  const HmsAppBar({super.key, required this.title});

  final String title;

  @override
  Size get preferredSize => const Size.fromHeight(kToolbarHeight);

  @override
  Widget build(BuildContext context) {
    return AppBar(
      leading: IconButton(
        icon: const Icon(Icons.keyboard_arrow_left, size: 34),
        onPressed: () => Navigator.pop(context),
      ),
      title: Text(title),
    );
  }
}

class CompactSearchField extends StatefulWidget {
  const CompactSearchField({super.key});

  @override
  State<CompactSearchField> createState() => _CompactSearchFieldState();
}

class _CompactSearchFieldState extends State<CompactSearchField> {
  /// Typed one after another into the placeholder.
  static const words = ['home', 'location', 'town', 'area', 'boarding house'];

  /// What screen readers announce for the field.
  static const spokenHint = 'Search homes, locations and towns';

  final _controller = TextEditingController();
  bool _empty = true;

  @override
  void initState() {
    super.initState();
    _controller.addListener(() {
      final empty = _controller.text.isEmpty;
      if (empty != _empty) setState(() => _empty = empty);
    });
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 52,
      child: Stack(
        alignment: Alignment.centerLeft,
        children: [
          TextField(
            controller: _controller,
            textAlignVertical: TextAlignVertical.center,
            decoration: InputDecoration(
              // Read out by screen readers; the visible placeholder is the
              // typing animation drawn over the field.
              hintText: spokenHint,
              hintStyle: const TextStyle(color: Colors.transparent),
              suffixIcon: const Icon(
                Icons.search_rounded,
                size: 36,
                color: Colors.black,
              ),
              filled: true,
              fillColor: Colors.white.withValues(alpha: 0.95),
              contentPadding: const EdgeInsets.fromLTRB(34, 0, 12, 0),
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(28),
                borderSide: BorderSide.none,
              ),
              enabledBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(28),
                borderSide: BorderSide(
                  color: brandPrimary.withValues(alpha: 0.18),
                ),
              ),
              focusedBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(28),
                borderSide: const BorderSide(color: brandPrimary),
              ),
            ),
          ),
          // Hidden as soon as anything is typed; back when the box is empty.
          if (_empty)
            const Positioned(
              left: 34,
              right: 50,
              top: 0,
              bottom: 0,
              child: IgnorePointer(
                child: Align(
                  alignment: Alignment.centerLeft,
                  child: RepaintBoundary(child: TypingHint(words: words)),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

// ─── Bottom Navigation ────────────────────────────────────────────────────────

enum HmsTab { home, properties, map, saved, profile }

/// The app's bottom bar: five destinations with the map in the middle.
/// Adding a property is the floating [AddListingFab] above it.
class HmsBottomNavigationDock extends StatelessWidget {
  const HmsBottomNavigationDock({super.key, this.current});

  /// The highlighted tab, or null on screens that are not a tab.
  final HmsTab? current;

  static const _tabs = [
    _NavTab(
      tab: HmsTab.home,
      route: Routes.home,
      icon: Icons.home_rounded,
      outlinedIcon: Icons.home_outlined,
      label: 'Home',
    ),
    _NavTab(
      tab: HmsTab.properties,
      route: Routes.myListings,
      icon: Icons.apartment_rounded,
      outlinedIcon: Icons.apartment_outlined,
      label: 'Properties',
    ),
    _NavTab(
      tab: HmsTab.map,
      route: Routes.map,
      icon: Icons.map_rounded,
      outlinedIcon: Icons.map_outlined,
      label: 'Map',
    ),
    _NavTab(
      tab: HmsTab.saved,
      route: Routes.saved,
      icon: Icons.favorite_rounded,
      outlinedIcon: Icons.favorite_outline_rounded,
      label: 'Saved',
    ),
    _NavTab(
      tab: HmsTab.profile,
      route: Routes.account,
      icon: Icons.person_rounded,
      outlinedIcon: Icons.person_outline_rounded,
      label: 'Profile',
    ),
  ];

  void _open(BuildContext context, _NavTab tab) {
    if (tab.tab == current) return;
    Navigator.pushNamedAndRemoveUntil(
      context,
      tab.route,
      // Home stays underneath the other tabs so Back returns to it.
      tab.tab == HmsTab.home ? (_) => false : ModalRoute.withName(Routes.home),
    );
  }

  @override
  Widget build(BuildContext context) {
    Widget item(_NavTab tab) => Expanded(
      child: _NavItem(
        tab: tab,
        selected: current == tab.tab,
        onTap: () => _open(context, tab),
      ),
    );

    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.08),
            blurRadius: 20,
            offset: const Offset(0, -4),
          ),
        ],
      ),
      child: SafeArea(
        top: false,
        child: SizedBox(
          height: 70,
          child: Row(children: [for (final tab in _tabs) item(tab)]),
        ),
      ),
    );
  }
}

/// The "add a property" button, floating above the bottom bar on the right
/// of the main tabs, like WhatsApp's new-chat button.
class AddListingFab extends StatelessWidget {
  const AddListingFab({super.key});

  /// Room to leave under the last item of a list so the button never covers
  /// it.
  static const clearance = 88.0;

  @override
  Widget build(BuildContext context) {
    return FloatingActionButton(
      tooltip: 'Add a property',
      onPressed: () => Navigator.pushNamed(context, Routes.addListing),
      backgroundColor: brandPrimary,
      foregroundColor: Colors.white,
      elevation: 6,
      highlightElevation: 10,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
      child: const Icon(Icons.add_rounded, size: 32),
    );
  }
}

class _NavTab {
  const _NavTab({
    required this.tab,
    required this.route,
    required this.icon,
    required this.outlinedIcon,
    required this.label,
  });

  final HmsTab tab;
  final String route;
  final IconData icon;
  final IconData outlinedIcon;
  final String label;
}

class _NavItem extends StatelessWidget {
  const _NavItem({
    required this.tab,
    required this.selected,
    required this.onTap,
  });

  final _NavTab tab;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: onTap,
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          AnimatedContainer(
            duration: const Duration(milliseconds: 250),
            curve: Curves.easeOutCubic,
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 5),
            decoration: BoxDecoration(
              color: selected
                  ? brandPrimary.withValues(alpha: 0.12)
                  : Colors.transparent,
              borderRadius: BorderRadius.circular(24),
            ),
            child: Icon(
              selected ? tab.icon : tab.outlinedIcon,
              color: selected ? brandPrimary : const Color(0xFFAAAAAA),
              size: 24,
            ),
          ),
          const SizedBox(height: 2),
          AnimatedDefaultTextStyle(
            duration: const Duration(milliseconds: 250),
            style: TextStyle(
              fontSize: 11,
              fontWeight: selected ? FontWeight.w700 : FontWeight.w400,
              color: selected ? brandPrimary : const Color(0xFFAAAAAA),
            ),
            child: Text(tab.label),
          ),
        ],
      ),
    );
  }
}
