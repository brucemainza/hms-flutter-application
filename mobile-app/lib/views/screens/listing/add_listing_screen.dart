part of '../../../main.dart';

class AddListingScreen extends StatefulWidget {
  const AddListingScreen({super.key, this.viewModel});

  /// Injected by tests.
  final AddListingViewModel? viewModel;

  @override
  State<AddListingScreen> createState() => _AddListingScreenState();
}

class _AddListingScreenState extends State<AddListingScreen> {
  late final viewModel = widget.viewModel ?? AddListingViewModel();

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

  void _continue() {
    FocusScope.of(context).unfocus();
    if (viewModel.isLastStep) {
      final listing = viewModel.publish();
      if (listing == null) return;
      Navigator.pushReplacementNamed(
        context,
        Routes.listingPublished,
        arguments: listing,
      );
      return;
    }
    final problem = viewModel.next();
    if (problem != null) showSnack(context, problem);
  }

  void _back() {
    FocusScope.of(context).unfocus();
    if (!viewModel.back()) Navigator.pop(context);
  }

  Future<void> _pickLocation() async {
    final picked = await Navigator.push<PickedLocation>(
      context,
      MaterialPageRoute(
        builder: (_) => LocationPickerScreen(initial: viewModel.location),
      ),
    );
    if (picked != null && mounted) viewModel.setLocation(picked);
  }

  @override
  Widget build(BuildContext context) {
    final step = viewModel.step;
    return PopScope(
      canPop: viewModel.isFirstStep,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) viewModel.back();
      },
      child: Scaffold(
        appBar: AppBar(
          leading: IconButton(
            icon: Icon(viewModel.isFirstStep ? Icons.close : Icons.arrow_back),
            tooltip: viewModel.isFirstStep ? 'Close' : 'Back',
            onPressed: _back,
          ),
          title: const Text('Add a property'),
          bottom: PreferredSize(
            preferredSize: const Size.fromHeight(4),
            child: TweenAnimationBuilder<double>(
              tween: Tween(end: viewModel.progress),
              duration: const Duration(milliseconds: 350),
              curve: Curves.easeOutCubic,
              builder: (_, value, _) => LinearProgressIndicator(
                value: value,
                minHeight: 4,
                color: brandPrimary,
                backgroundColor: brandTint,
              ),
            ),
          ),
        ),
        body: AnimatedSwitcher(
          duration: const Duration(milliseconds: 280),
          switchInCurve: Curves.easeOutCubic,
          switchOutCurve: Curves.easeInCubic,
          transitionBuilder: (child, animation) => FadeTransition(
            opacity: animation,
            child: SlideTransition(
              position: Tween<Offset>(
                begin: const Offset(0.06, 0),
                end: Offset.zero,
              ).animate(animation),
              child: child,
            ),
          ),
          child: ListView(
            key: ValueKey(step),
            keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
            padding: const EdgeInsets.fromLTRB(20, 20, 20, 24),
            children: switch (step) {
              ListingStep.type => _typeStep(viewModel),
              ListingStep.details => _detailsStep(viewModel),
              ListingStep.rooms => _roomsStep(viewModel),
              ListingStep.location => _locationStep(viewModel, _pickLocation),
              ListingStep.review => _reviewStep(viewModel),
            },
          ),
        ),
        bottomNavigationBar: SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
            child: ElevatedButton(
              onPressed: _continue,
              child: Text(
                viewModel.isLastStep ? 'Publish listing' : 'Continue',
              ),
            ),
          ),
        ),
      ),
    );
  }
}
