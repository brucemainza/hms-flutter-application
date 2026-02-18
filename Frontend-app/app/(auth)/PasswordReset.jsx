/*
Overview:
- Screen component for password reset within the auth flow.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Intended to handle UI and actions for requesting and performing password resets.
- Routed by Expo Router; this file maps to the `(auth)` route segment.
*/

import React, { useMemo, useState, useEffect } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	StyleSheet,
	Platform,
	KeyboardAvoidingView,
	ScrollView,
	Alert,
	ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import Colors from "../../constants/Colors";
import { useTheme } from "../../contexts/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import HeaderBack from "../../components/HeaderBack";
import ProgressBar from "../../components/ProgressBar";
import { resetPasswordRequest, resetPasswordVerify, resetPasswordConfirm } from "../../services/api";

export default function PasswordReset() {
	const router = useRouter();
	const theme = useTheme?.() || { colors: Colors };
	const colors = theme.colors || Colors;
	const insets = useSafeAreaInsets();

	const [step, setStep] = useState(1);
	const [email, setEmail] = useState("");
	const [code, setCode] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [showNewPassword, setShowNewPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [passwordError, setPasswordError] = useState("");
	const [confirmPasswordError, setConfirmPasswordError] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [codeExpiresAt, setCodeExpiresAt] = useState(null);
	const [remainingSeconds, setRemainingSeconds] = useState(null);

	useEffect(() => {
		if (!codeExpiresAt || step < 2) return;
		const tick = () => {
			const diff = Math.max(0, Math.floor((codeExpiresAt - Date.now()) / 1000));
			setRemainingSeconds(diff);
		};
		tick();
		const timerId = setInterval(tick, 1000);
		return () => clearInterval(timerId);
	}, [codeExpiresAt, step]);

	const handleRequestCode = async () => {
		if (!email.trim()) {
			Alert.alert("Missing Email", "Please enter the email linked to your account.");
			return;
		}

		try {
			setIsLoading(true);
			await resetPasswordRequest(email.trim());
			Alert.alert(
				"Reset Code Sent",
				"If this email is registered to your account, you will receive a reset code shortly."
			);
			setCodeExpiresAt(Date.now() + 60 * 60 * 1000);
			setStep(2);
		} catch (error) {
			const message =
				error.response?.data?.detail ||
				error.message ||
				"Unable to request a reset code. Please try again.";
			Alert.alert("Request Failed", message);
		} finally {
			setIsLoading(false);
		}
	};

	const handleVerifyCode = async () => {
		const cleaned = code.trim();
		if (!email.trim()) {
			Alert.alert("Missing Email", "Please enter the email linked to your account.");
			return;
		}
		if (cleaned.length !== 6) {
			Alert.alert("Invalid Code", "Please enter the 6-digit code sent to your email.");
			return;
		}

		try {
			setIsLoading(true);
			await resetPasswordVerify(email.trim(), cleaned);
			setStep(3);
		} catch (error) {
			const data = error.response?.data;
			let message = "Invalid or expired code. Please try again.";
			if (data && typeof data === "object") {
				const firstKey = Object.keys(data)[0];
				const firstVal = data[firstKey];
				if (Array.isArray(firstVal) && firstVal.length) {
					message = `${firstKey}: ${firstVal[0]}`;
				} else if (typeof firstVal === "string") {
					message = `${firstKey}: ${firstVal}`;
				} else if (data.detail) {
					message = data.detail;
				}
			} else if (error.message) {
				message = error.message;
			}
			Alert.alert("Verification Failed", message);
		} finally {
			setIsLoading(false);
		}
	};

	const formatCountdown = (seconds) => {
		if (seconds === null) return "60:00";
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	};

	const checkPasswordStrength = (pwd) => {
		const checks = {
			length: pwd.length >= 8,
			uppercase: /[A-Z]/.test(pwd),
			lowercase: /[a-z]/.test(pwd),
			number: /[0-9]/.test(pwd),
			special: /[!@#$%^&*(),.?":{}|<>]/.test(pwd),
		};
		const score = Object.values(checks).filter(Boolean).length;
		let strength = "weak";
		let strengthColor = "#ef4444";
		if (score === 5) { strength = "very strong"; strengthColor = "#10b981"; }
		else if (score === 4) { strength = "strong"; strengthColor = "#22c55e"; }
		else if (score === 3) { strength = "moderate"; strengthColor = "#f59e0b"; }
		else if (score === 2) { strength = "weak"; strengthColor = "#ef4444"; }
		else { strength = "very weak"; strengthColor = "#dc2626"; }
		return { checks, strength, strengthColor, score };
	};

	const hasUniqueCharacters = (pwd) => new Set(pwd).size >= 4;

	const passwordStrength = useMemo(() => checkPasswordStrength(newPassword), [newPassword]);

	const handleNewPasswordChange = (text) => {
		setNewPassword(text);
		if (text && confirmPassword && text !== confirmPassword) {
			setConfirmPasswordError("Passwords do not match");
		} else {
			setConfirmPasswordError("");
		}
		if (text) {
			const strength = checkPasswordStrength(text);
			if (strength.score < 3) setPasswordError("Password is too weak");
			else if (!hasUniqueCharacters(text)) setPasswordError("Password must contain at least 4 unique characters");
			else setPasswordError("");
		} else setPasswordError("");
	};

	const handleConfirmPasswordChange = (text) => {
		setConfirmPassword(text);
		if (text && newPassword && text !== newPassword) setConfirmPasswordError("Passwords do not match");
		else setConfirmPasswordError("");
	};

	const handleResetPassword = async () => {
		const isPasswordValid = passwordStrength.score >= 3 && hasUniqueCharacters(newPassword);
		const doPasswordsMatch = newPassword === confirmPassword && newPassword !== "";
		if (!isPasswordValid) {
			setPasswordError("Password does not meet requirements");
			return;
		}
		if (!doPasswordsMatch) {
			setConfirmPasswordError("Passwords do not match");
			return;
		}
		if (!newPassword || !confirmPassword) {
			Alert.alert("Missing Password", "Please enter and confirm your new password.");
			return;
		}

		try {
			setIsLoading(true);
			await resetPasswordConfirm(email.trim(), code.trim(), newPassword, confirmPassword);
			Alert.alert(
				"Password Reset",
				"Password has been reset successfully. You may proceed to log in",
				[{ text: "OK", onPress: () => router.replace("/(auth)/Login") }]
			);
		} catch (error) {
			const data = error.response?.data;
			let message = "Unable to reset password. Please try again.";
			if (data && typeof data === "object") {
				const firstKey = Object.keys(data)[0];
				const firstVal = data[firstKey];
				if (Array.isArray(firstVal) && firstVal.length) {
					message = `${firstKey}: ${firstVal[0]}`;
				} else if (typeof firstVal === "string") {
					message = `${firstKey}: ${firstVal}`;
				} else if (data.detail) {
					message = data.detail;
				}
			} else if (error.message) {
				message = error.message;
			}
			Alert.alert("Reset Failed", message);
		} finally {
			setIsLoading(false);
		}
	};

	const handleBack = () => {
		if (step > 1) {
			setStep((prev) => Math.max(1, prev - 1));
			return;
		}
		router.replace("/(auth)/Login");
	};

	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					flex: 1,
					padding: 20,
					justifyContent: "flex-start",
					paddingTop: 170,
					backgroundColor: colors.background,
				},
				headerContainer: {
					position: "absolute",
					top: 0,
					left: 0,
					right: 0,
					zIndex: 10,
					paddingTop: Math.max(insets.top - 100, 4),
				},
				title: { fontSize: 22, fontWeight: "bold", textAlign: "center", color: colors.textDark },
				subtitle: { fontSize: 14, textAlign: "center", color: colors.textMuted, marginBottom: 24 },
				fieldLabel: {
					fontSize: 15,
					fontWeight: "600",
					color: colors.textDark,
					marginBottom: 6,
					marginTop: 6,
				},
				input: {
					borderWidth: 1,
					borderColor: colors.border,
					borderRadius: 6,
					padding: 12,
					marginBottom: 14,
					backgroundColor: colors.inputBackground,
					color: colors.textDark,
				},
				inputError: {
					borderColor: "#ef4444",
				},
				codeInput: {
					letterSpacing: 8,
					textAlign: "center",
					fontSize: 18,
					fontWeight: "700",
				},
				helperText: { textAlign: "center", color: colors.textMuted, marginBottom: 10 },
				errorText: {
					color: "#ef4444",
					fontSize: 12,
					marginTop: -8,
					marginBottom: 8,
				},
				helpText: {
					color: "#10b981",
					fontSize: 12,
					marginTop: -8,
					marginBottom: 8,
				},
				inputContainer: {
					position: "relative",
					flexDirection: "row",
					alignItems: "center",
				},
				passwordInput: {
					flex: 1,
					paddingRight: 45,
				},
				eyeIcon: {
					position: "absolute",
					right: 10,
					padding: 3,
					top: 10,
				},
				strengthContainer: {
					marginBottom: 12,
					marginTop: 4,
				},
				strengthBar: {
					height: 4,
					backgroundColor: colors.border,
					borderRadius: 2,
					overflow: "hidden",
					marginBottom: 4,
				},
				strengthFill: {
					height: "100%",
					borderRadius: 2,
				},
				strengthText: {
					fontSize: 12,
					fontWeight: "600",
				},
				requirementsContainer: {
					backgroundColor: colors.card,
					borderRadius: 8,
					padding: 12,
					marginBottom: 12,
					borderWidth: 1,
					borderColor: colors.border,
				},
				requirementsTitle: {
					fontSize: 13,
					fontWeight: "600",
					color: colors.textDark,
					marginBottom: 8,
				},
				requirementItem: {
					flexDirection: "row",
					alignItems: "center",
					marginBottom: 6,
				},
				requirementText: {
					fontSize: 12,
					marginLeft: 8,
				},
				button: { backgroundColor: colors.primary, padding: 14, borderRadius: 8 },
				buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
				link: { color: colors.primary, fontWeight: "600", textAlign: "center", marginTop: 12 },
			}),
		[colors, insets.top]
	);

	return (
		<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
			<ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" style={{ backgroundColor: colors.background }}>
				<View style={styles.container}>
					<View style={styles.headerContainer}>
						<HeaderBack onPress={handleBack} close />
					</View>
					<ProgressBar step={step} total={3} />

					<Text style={styles.title}>Reset Password</Text>
					<Text style={styles.subtitle}>
						{step === 1 && "Enter the email linked to your account."}
						{step === 2 && "Enter the 6-digit code sent to your email."}
						{step === 3 && "Create a new password to secure your account."}
					</Text>

					{step === 1 && (
						<>
							<Text style={styles.fieldLabel}>Email</Text>
							<TextInput
								style={styles.input}
								placeholder="Email"
								placeholderTextColor={colors.placeholder}
								value={email}
								onChangeText={setEmail}
								keyboardType="email-address"
								autoCapitalize="none"
							/>

							<TouchableOpacity
								style={[styles.button, isLoading && { opacity: 0.7 }]}
								onPress={handleRequestCode}
								disabled={isLoading}
							>
								{isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Send Reset Code</Text>}
							</TouchableOpacity>
						</>
					)}

					{step === 2 && (
						<>
							<Text style={styles.fieldLabel}>Reset Code</Text>
							<TextInput
								style={[styles.input, styles.codeInput]}
								placeholder="000000"
								placeholderTextColor={colors.placeholder}
								value={code}
								onChangeText={setCode}
								keyboardType="number-pad"
								maxLength={6}
							/>
							<Text style={styles.helperText}>Code expires in {formatCountdown(remainingSeconds)}</Text>

							<TouchableOpacity
								style={[styles.button, isLoading && { opacity: 0.7 }]}
								onPress={handleVerifyCode}
								disabled={isLoading}
							>
								{isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify Code</Text>}
							</TouchableOpacity>

							<TouchableOpacity onPress={handleRequestCode} disabled={isLoading}>
								<Text style={styles.link}>Resend code</Text>
							</TouchableOpacity>
						</>
					)}

					{step === 3 && (
						<>
							<Text style={styles.fieldLabel}>New Password</Text>
							<View style={styles.inputContainer}>
								<TextInput
									style={[styles.input, styles.passwordInput, passwordError && styles.inputError]}
									placeholder="New password"
									placeholderTextColor={colors.placeholder}
									value={newPassword}
									onChangeText={handleNewPasswordChange}
									secureTextEntry={!showNewPassword}
								/>
								<TouchableOpacity
									style={styles.eyeIcon}
									onPress={() => setShowNewPassword(!showNewPassword)}
								>
									<Ionicons
										name={showNewPassword ? "eye" : "eye-off"}
										size={20}
										color={colors.textMuted}
									/>
								</TouchableOpacity>
							</View>
							{passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}

							{newPassword && (
								<View style={styles.strengthContainer}>
									<View style={styles.strengthBar}>
										<View
											style={[
												styles.strengthFill,
												{
													width: `${(passwordStrength.score / 5) * 100}%`,
													backgroundColor: passwordStrength.strengthColor,
												},
											]}
										/>
									</View>
									<Text style={[styles.strengthText, { color: passwordStrength.strengthColor }]}>
										{passwordStrength.strength.charAt(0).toUpperCase() + passwordStrength.strength.slice(1)}
									</Text>
								</View>
							)}

							{newPassword && (
								<View style={styles.requirementsContainer}>
									<Text style={styles.requirementsTitle}>Password must contain:</Text>
									<View style={styles.requirementItem}>
										<MaterialIcons
											name={passwordStrength.checks.length ? "check-circle" : "radio-button-unchecked"}
											size={16}
											color={passwordStrength.checks.length ? "#10b981" : colors.textMuted}
										/>
										<Text
											style={[
												styles.requirementText,
												{ color: passwordStrength.checks.length ? "#10b981" : colors.textMuted },
											]}
										>
											At least 8 characters
										</Text>
									</View>
									<View style={styles.requirementItem}>
										<MaterialIcons
											name={passwordStrength.checks.uppercase ? "check-circle" : "radio-button-unchecked"}
											size={16}
											color={passwordStrength.checks.uppercase ? "#10b981" : colors.textMuted}
										/>
										<Text
											style={[
												styles.requirementText,
												{ color: passwordStrength.checks.uppercase ? "#10b981" : colors.textMuted },
											]}
										>
											One uppercase letter
										</Text>
									</View>
									<View style={styles.requirementItem}>
										<MaterialIcons
											name={passwordStrength.checks.lowercase ? "check-circle" : "radio-button-unchecked"}
											size={16}
											color={passwordStrength.checks.lowercase ? "#10b981" : colors.textMuted}
										/>
										<Text
											style={[
												styles.requirementText,
												{ color: passwordStrength.checks.lowercase ? "#10b981" : colors.textMuted },
											]}
										>
											One lowercase letter
										</Text>
									</View>
									<View style={styles.requirementItem}>
										<MaterialIcons
											name={passwordStrength.checks.number ? "check-circle" : "radio-button-unchecked"}
											size={16}
											color={passwordStrength.checks.number ? "#10b981" : colors.textMuted}
										/>
										<Text
											style={[
												styles.requirementText,
												{ color: passwordStrength.checks.number ? "#10b981" : colors.textMuted },
											]}
										>
											One number
										</Text>
									</View>
									<View style={styles.requirementItem}>
										<MaterialIcons
											name={passwordStrength.checks.special ? "check-circle" : "radio-button-unchecked"}
											size={16}
											color={passwordStrength.checks.special ? "#10b981" : colors.textMuted}
										/>
										<Text
											style={[
												styles.requirementText,
												{ color: passwordStrength.checks.special ? "#10b981" : colors.textMuted },
											]}
										>
											One special character
										</Text>
									</View>
									<View style={styles.requirementItem}>
										<MaterialIcons
											name={hasUniqueCharacters(newPassword) ? "check-circle" : "radio-button-unchecked"}
											size={16}
											color={hasUniqueCharacters(newPassword) ? "#10b981" : colors.textMuted}
										/>
										<Text
											style={[
												styles.requirementText,
												{ color: hasUniqueCharacters(newPassword) ? "#10b981" : colors.textMuted },
											]}
										>
											At least 4 unique characters
										</Text>
									</View>
								</View>
							)}

							<Text style={styles.fieldLabel}>Confirm Password</Text>
							<View style={styles.inputContainer}>
								<TextInput
									style={[styles.input, styles.passwordInput, confirmPasswordError && styles.inputError]}
									placeholder="Confirm password"
									placeholderTextColor={colors.placeholder}
									value={confirmPassword}
									onChangeText={handleConfirmPasswordChange}
									secureTextEntry={!showConfirmPassword}
								/>
								<TouchableOpacity
									style={styles.eyeIcon}
									onPress={() => setShowConfirmPassword(!showConfirmPassword)}
								>
									<Ionicons
										name={showConfirmPassword ? "eye" : "eye-off"}
										size={20}
										color={colors.textMuted}
									/>
								</TouchableOpacity>
							</View>
							{confirmPasswordError ? (
								<Text style={styles.errorText}>{confirmPasswordError}</Text>
							) : null}
							{confirmPassword && newPassword === confirmPassword && !confirmPasswordError && (
								<Text style={styles.helpText}>Passwords match</Text>
							)}

							<TouchableOpacity
								style={[styles.button, isLoading && { opacity: 0.7 }]}
								onPress={handleResetPassword}
								disabled={isLoading}
							>
								{isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Reset Password</Text>}
							</TouchableOpacity>
						</>
					)}
				</View>
			</ScrollView>
		</KeyboardAvoidingView>
	);
}

