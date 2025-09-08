import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateMobileMoneyRequest } from "@/api/MyUserApi";
import { useNavigate } from "react-router-dom";

const MobileMoneyRequestPage = () => {
  const navigate = useNavigate();
  const { createRequest } = useCreateMobileMoneyRequest();
  const [type, setType] = useState("deposit");
  const [network, setNetwork] = useState("MTN");
  const [amount, setAmount] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!amount || !phoneNumber || !customerName) return;
    setLoading(true);
    try {
      await createRequest({ type, network, amount: Number(amount), notes, phoneNumber, customerName } as any);
      navigate("/mobile-money/status");
    } catch (e) {
      console.error(e);
      alert("Failed to submit request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle>Request Mobile Money</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            <label className="text-sm">Name for Transaction</label>
            <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="e.g. Ama Mensah" />
          </div>
          <div className="grid grid-cols-1 gap-3">
            <label className="text-sm">Phone Number</label>
            <Input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="e.g. 024XXXXXXX" />
          </div>
          <div className="grid grid-cols-1 gap-3">
            <label className="text-sm">Type</label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="deposit">Deposit</SelectItem>
                <SelectItem value="withdraw">Withdraw</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 gap-3">
            <label className="text-sm">Network</label>
            <Select value={network} onValueChange={setNetwork}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MTN">MTN</SelectItem>
                <SelectItem value="Vodafone">Vodafone</SelectItem>
                <SelectItem value="AirtelTigo">AirtelTigo</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 gap-3">
            <label className="text-sm">Amount (GHS)</label>
            <Input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" min={1} placeholder="e.g. 100" />
          </div>
          <div className="grid grid-cols-1 gap-3">
            <label className="text-sm">Notes (optional)</label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any helpful info" />
          </div>
          <Button className="w-full" onClick={submit} disabled={loading || !amount}>
            {loading ? "Submitting..." : "Submit Request"}
          </Button>
          <p className="text-xs text-gray-500">A small service fee applies and will be shown to your delivery personnel.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default MobileMoneyRequestPage;


