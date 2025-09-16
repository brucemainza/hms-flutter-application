from django import forms
from onboard.models import User

# Form for user signup using the User model
class UserSignupForm(forms.ModelForm):
    class Meta:
        model = User
        # Fields to be included in the signup form
        fields = ['name', 'dob', 'email', 'phone', 'address', 'university', 'profile_picture']

# Form for setting up password with confirmation
class PasswordSetupForm(forms.Form):
    password = forms.CharField(widget=forms.PasswordInput)
    confirm_password = forms.CharField(widget=forms.PasswordInput)

    def clean(self):
        cleaned_data = super().clean()
        password = cleaned_data.get("password")
        confirm_password = cleaned_data.get("confirm_password")

        # Check if both passwords match
        if password != confirm_password:
            raise forms.ValidationError("Passwords do not match")