from django import forms
from onboard.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

# Form for user signup using the User model
class UserSignupForm(forms.ModelForm):
    password = forms.CharField(widget=forms.PasswordInput, required=True)
    password2 = forms.CharField(widget=forms.PasswordInput, required=True, label="Confirm password")
    class Meta:
        model = User
        # Fields to be included in the signup form
        fields = ['name', 'dob', 'email', 'phone', 'address', 'university', 'profile_picture', 'password', 'password2']

    def clean(self):
        cleaned = super().clean()
        pw = cleaned.get("password")
        pw2 = cleaned.get("password2")
        if pw and pw2 and pw != pw2:
            raise forms.ValidationError("Passwords do not match")
        # Validate password strength
        if pw:
            validate_password(pw, user=User(email=cleaned.get('email')))
        return cleaned
    
    def save(self, commit=True):
        user = super().save(commit=False)
        password = self.cleaned_data.get("password")
        if password:
            user.set_password(password)
        if commit:
            user.save()
        return user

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
        validate_password(password)
        return cleaned_data