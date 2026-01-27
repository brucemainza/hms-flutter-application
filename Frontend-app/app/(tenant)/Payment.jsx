/*
Overview:
- Tenant screen for making or reviewing payments.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Handles payment UI, history, and actions; routed via Expo Router.
*/

import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import { getAuthToken, API_BASE } from "../../services/api";
import BottomNav from "../../components/BottomNav";

export default function Payment() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { applicationId, contractId } = useLocalSearchParams();

  const [loading, setLoading] = useState(true);
  const [contract, setContract] = useState(null);
  const [application, setApplication] = useState(null);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [paymentPlan, setPaymentPlan] = useState("full"); // "monthly" or "full"

  useEffect(() => {
    fetchPaymentDetails();
  }, []);

  const fetchPaymentDetails = async () => {
    try {
      setLoading(true);
      const baseUrl = API_BASE || "http://localhost:8000";
      const token = await getAuthToken();

      // Fetch contract details
      const contractRes = await fetch(`${baseUrl}/apply/contracts/${contractId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Contract fetch status", contractRes.status);

      if (contractRes.ok) {
        const contractData = await contractRes.json();
        console.log("Contract payload", {
          bedspace_price: contractData?.application?.block?.bedspace_price,
          stay_duration_months: contractData?.stay_duration_months,
          payment_deadline: contractData?.payment_deadline,
          payment_made: contractData?.payment_made,
        });
        setContract(contractData);
      } else {
        const errorText = await contractRes.text();
        console.log("Contract fetch failed", contractRes.status, errorText?.slice(0, 300));
      }

      // Fetch application details
      const appRes = await fetch(`${baseUrl}/apply/my-applications/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (appRes.ok) {
        const applicationsData = await appRes.json();
        const app = Array.isArray(applicationsData)
          ? applicationsData.find((a) => a.id === parseInt(applicationId))
          : null;
        if (app) {
          console.log("Selected application payload", {
            id: app.id,
            bedspace_price: app?.bedspace_price,
            block: app?.block,
          });
          setApplication(app);
        }
      } else {
        const errorText = await appRes.text();
        console.log("Applications fetch failed", appRes.status, errorText?.slice(0, 300));
      }
    } catch (e) {
      console.error("Failed to fetch payment details:", e);
      Alert.alert("Error", "Failed to load payment details");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (alreadyPaid) {
      Alert.alert("Info", "Payment is already recorded for this contract.");
      return;
    }

    if (isDeadlinePassed) {
      Alert.alert("Error", "Payment deadline has passed. Please contact support.");
      return;
    }

    setProcessingPayment(true);
    try {
      const baseUrl = API_BASE || "http://localhost:8000";
      const token = await getAuthToken();

      const response = await fetch(`${baseUrl}/apply/contracts/${contractId}/pay/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          payment_method: paymentMethod || "bank_transfer",
          payment_plan: paymentPlan,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        Alert.alert("Error", error.detail || "Payment failed");
        setProcessingPayment(false);
        return;
      }

      // Payment successful
      Alert.alert(
        "Payment Successful",
        "Your payment has been processed successfully! Your application is now complete.",
        [
          {
            text: "View Applications",
            onPress: () => router.replace("/(tenant)/Applications"),
          },
        ]
      );
    } catch (e) {
      console.error("Failed to process payment:", e);
      Alert.alert("Error", "Payment processing failed: " + e.message);
    } finally {
      setProcessingPayment(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  const monthlyRent = Number(
    contract?.application?.block?.bedspace_price ??
    application?.bedspace_price ??
    application?.block?.bedspace_price ??
    application?.hostel_block?.bedspace_price ??
    0
  );
  const months = Number(contract?.stay_duration_months || application?.stay_duration_months || 1);
  const totalAmount = monthlyRent * months;
  const amountToPay = paymentPlan === "monthly" ? monthlyRent : totalAmount;
  const paymentDeadline = contract?.payment_deadline ? new Date(contract.payment_deadline) : null;
  const isDeadlinePassed = paymentDeadline ? new Date() > paymentDeadline : false;
  const alreadyPaid = !!contract?.payment_made;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.textDark} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.textDark }]}>Payment</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Success Banner */}
        <View style={[styles.successBanner, { backgroundColor: colors.inputBackground }]}>
          <Ionicons name="checkmark-circle" size={32} color="#10b981" />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.bannerTitle, { color: colors.textDark }]}>Contract Signed!</Text>
            <Text style={[styles.bannerText, { color: colors.textMuted }]}>
              Now complete your payment to finalize your booking
            </Text>
          </View>
        </View>

        {/* Payment Summary */}
        <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Payment Summary</Text>

          {/* Payment Status */}
          {alreadyPaid && (
            <View style={[styles.infoRow, { marginBottom: 8 }]}>
              <Text style={[styles.label, { color: colors.textMuted }]}>Status</Text>
              <Text style={[styles.value, { color: colors.primary }]}>Paid</Text>
            </View>
          )}

          {!alreadyPaid && paymentDeadline && (
            <View style={[styles.infoRow, { marginBottom: 8 }]}>
              <Text style={[styles.label, { color: colors.textMuted }]}>Payment Deadline</Text>
              <Text style={[styles.value, { color: isDeadlinePassed ? "#ef4444" : colors.textDark }]}>
                {paymentDeadline.toLocaleDateString()}
                {isDeadlinePassed ? " (Passed)" : ""}
              </Text>
            </View>
          )}

          {/* Hostel Info */}
          {application && (
            <View style={styles.infoRow}>
              <Text style={[styles.label, { color: colors.textMuted }]}>Hostel</Text>
              <Text style={[styles.value, { color: colors.textDark }]}>{application.hostel_name}</Text>
            </View>
          )}

          {/* Duration */}
          {contract && (
            <>
              <View style={styles.infoRow}>
                <Text style={[styles.label, { color: colors.textMuted }]}>Check-in Date</Text>
                <Text style={[styles.value, { color: colors.textDark }]}>
                  {new Date(contract.start_date).toLocaleDateString()}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={[styles.label, { color: colors.textMuted }]}>Stay Duration</Text>
                <Text style={[styles.value, { color: colors.textDark }]}>
                  {contract.stay_duration_months} month{contract.stay_duration_months > 1 ? "s" : ""}
                </Text>
              </View>
            </>
          )}

          {/* Pricing Breakdown */}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Monthly Rent</Text>
            <Text style={[styles.value, { color: colors.textDark }]}>K {monthlyRent}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Duration</Text>
            <Text style={[styles.value, { color: colors.textDark }]}>{months} month(s)</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Total for Stay</Text>
            <Text style={[styles.value, { color: colors.textDark }]}>{`K ${totalAmount}`}</Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Total */}
          <View style={[styles.totalRow, { backgroundColor: colors.inputBackground }]}>
            <Text style={[styles.totalLabel, { color: colors.textDark }]}>Total Amount Due</Text>
            <Text style={[styles.totalAmount, { color: colors.primary }]}>K {totalAmount}</Text>
          </View>
        </View>

        {/* Payment Plan */}
        <View style={[styles.methodsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Choose Payment Plan</Text>

          <TouchableOpacity
            style={[
              styles.methodButton,
              { borderColor: paymentPlan === "monthly" ? colors.primary : colors.border },
              paymentPlan === "monthly" && { backgroundColor: colors.primary + "10" },
            ]}
            onPress={() => setPaymentPlan("monthly")}
          >
            <View style={[styles.methodIcon, { backgroundColor: colors.inputBackground }]}>
              <Ionicons name="calendar-outline" size={24} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.methodName, { color: colors.textDark }]}>Pay Monthly</Text>
              <Text style={[styles.methodDesc, { color: colors.textMuted }]}>Pay K {monthlyRent} each month</Text>
            </View>
            {paymentPlan === "monthly" && (
              <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.methodButton,
              { borderColor: paymentPlan === "full" ? colors.primary : colors.border },
              paymentPlan === "full" && { backgroundColor: colors.primary + "10" },
            ]}
            onPress={() => setPaymentPlan("full")}
          >
            <View style={[styles.methodIcon, { backgroundColor: colors.inputBackground }]}>
              <Ionicons name="cash-outline" size={24} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.methodName, { color: colors.textDark }]}>Pay Full Stay</Text>
              <Text style={[styles.methodDesc, { color: colors.textMuted }]}>Pay K {totalAmount} for {months} month(s)</Text>
            </View>
            {paymentPlan === "full" && (
              <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
            )}
          </TouchableOpacity>
        </View>

        {/* Payment Methods */}
        {!alreadyPaid && !isDeadlinePassed && (
          <View style={[styles.methodsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Select Payment Method</Text>

            <TouchableOpacity
              style={[
                styles.methodButton,
                { borderColor: paymentMethod === "bank_transfer" ? colors.primary : colors.border },
                paymentMethod === "bank_transfer" && { backgroundColor: colors.primary + "10" },
              ]}
              onPress={() => setPaymentMethod("bank_transfer")}
            >
              <View style={[styles.methodIcon, { backgroundColor: colors.inputBackground }]}>
                <Ionicons name="card-outline" size={24} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.methodName, { color: colors.textDark }]}>Bank Transfer</Text>
                <Text style={[styles.methodDesc, { color: colors.textMuted }]}>Direct bank deposit</Text>
              </View>
              {paymentMethod === "bank_transfer" && (
                <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.methodButton,
                { borderColor: paymentMethod === "mobile_money" ? colors.primary : colors.border },
                paymentMethod === "mobile_money" && { backgroundColor: colors.primary + "10" },
              ]}
              onPress={() => setPaymentMethod("mobile_money")}
            >
              <View style={[styles.methodIcon, { backgroundColor: colors.inputBackground }]}>
                <Ionicons name="phone-portrait-outline" size={24} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.methodName, { color: colors.textDark }]}>Mobile Money</Text>
                <Text style={[styles.methodDesc, { color: colors.textMuted }]}>M-Pesa or similar services</Text>
              </View>
              {paymentMethod === "mobile_money" && (
                <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.methodButton,
                { borderColor: paymentMethod === "card" ? colors.primary : colors.border },
                paymentMethod === "card" && { backgroundColor: colors.primary + "10" },
              ]}
              onPress={() => setPaymentMethod("card")}
            >
              <View style={[styles.methodIcon, { backgroundColor: colors.inputBackground }]}>
                <Ionicons name="card-outline" size={24} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.methodName, { color: colors.textDark }]}>Credit/Debit Card</Text>
                <Text style={[styles.methodDesc, { color: colors.textMuted }]}>Visa, Mastercard, etc.</Text>
              </View>
              {paymentMethod === "card" && (
                <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Info Note */}
        <View style={[styles.infoNote, { backgroundColor: colors.inputBackground }]}>
          <Ionicons name="information-circle-outline" size={16} color={colors.primary} />
          <Text style={[styles.infoNoteText, { color: colors.textDark }]}>
            A confirmation email will be sent once your payment is processed successfully.
          </Text>
        </View>

        {/* Pay Button */}
        <View style={[styles.footer, { backgroundColor: colors.background }]}>
          <TouchableOpacity
            style={[styles.payButton, { backgroundColor: colors.primary }]}
            onPress={handlePayment}
            disabled={processingPayment || alreadyPaid || isDeadlinePassed}
          >
            {processingPayment ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="wallet-outline" size={18} color="#fff" />
                <Text style={styles.payButtonText}>
                  {alreadyPaid ? "Payment Recorded" : isDeadlinePassed ? "Deadline Passed" : `Pay K ${amountToPay}`}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  successBanner: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginVertical: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  bannerText: {
    fontSize: 12,
  },
  summaryCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
  },
  value: {
    fontSize: 13,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: "700",
  },
  methodsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  methodButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 12,
  },
  methodIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  methodName: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  methodDesc: {
    fontSize: 12,
  },
  infoNote: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  infoNoteText: {
    fontSize: 12,
    flex: 1,
    lineHeight: 16,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 80,
  },
  payButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  payButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});