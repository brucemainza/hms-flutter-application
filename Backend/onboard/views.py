from django.shortcuts import redirect, render
from .models import User
from onboard.forms import UserSignupForm


    
def register_user(request):
    if request.method == 'POST':
        email = request.POST.get('email')
        name = request.POST.get('name')

        password = request.POST.get('password')
        confirm_password = request.POST.get('confirm_password')

        if password != confirm_password:
                return render(request, 'onboard/register.html', {'error': 'Passwords do not match'})
                pass
            
        user = User.objects.create_user(email=email, name=name, password=password)
        user.set_unusable_password()

    return render(request, 'onboard/register.html', {'message': 'User registered successfully. Please set up your password.'})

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