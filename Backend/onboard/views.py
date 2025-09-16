from django.shortcuts import redirect, render

from onboard.forms import UserSignupForm

# View for user signup
def signup_view(request):
    if request.method == 'POST':
        # Handle signup logic here
        form = UserSignupForm(request.POST, request.FILES)
        if form.is_valid():
            user = form.save(commit=False)
            user.set_unusable_password()  # Password will be set later
            user.save()
            # Redirect to password setup view after signup
            return redirect('set_password', user_id=user.id)
    else:
        form = UserSignupForm()
    # Render signup form
    return render(request, 'onboard/signup.html', {'form': form})

# View for setting up user password
def setup_password_view(request, user_id):
    from onboard.forms import PasswordSetupForm
    from onboard.models import User

    user = User.objects.get(id=user_id)

    if request.method == 'POST':
        form = PasswordSetupForm(request.POST)
        if form.is_valid():
            password = form.cleaned_data['password']
            user.set_password(password)
            user.save()
            # Redirect to login after setting password
            return redirect('login')
    else:
        form = PasswordSetupForm()

    # Render password setup form
    return render(request, 'onboard/set_password.html', {'form': form, 'user': user})

# View to display all hostel blocks
def hostel_blocks_view(request):
    from onboard.models import HostelBlock
    blocks = HostelBlock.objects.all()
    # Render hostel blocks page
    return render(request, 'onboard/hostel_blocks.html', {'blocks': blocks})