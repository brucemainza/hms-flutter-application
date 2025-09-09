from django.shortcuts import redirect, render

from onboard.forms import UserSignupForm

# Create your views here.
def signup_view(request):
    if request.method == 'POST':
        # Handle signup logic here
        form = UserSignupForm(request.POST, request.FILES)
        if form.is_valid():
            user = form.save(commit=False)
            user.set_unusable_password()  # Password will be set later
            user.save()

            return redirect('set_password', user_id=user.id)
    else:
        form = UserSignupForm()
    return render(request, 'onboard/signup.html', {'form': form})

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
            return redirect('login')  # Redirect to login after setting password
    else:
        form = PasswordSetupForm()

    return render(request, 'onboard/set_password.html', {'form': form, 'user': user})

#This is where we have to add the html for the hostel block view

def hostel_blocks_view(request):
    from onboard.models import HostelBlock
    blocks = HostelBlock.objects.all()
    return render(request, 'onboard/hostel_blocks.html', {'blocks': blocks})