import { useMyMobileMoneyRequests } from "@/api/MyUserApi";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const MobileMoneyStatusPage = () => {
  const { data: listMine = [], isLoading, error } = useMyMobileMoneyRequests();
  const [phone, setPhone] = useState("");
  const [results, setResults] = useState<any[] | null>(null);

  if (isLoading) return <div className="py-6 text-center">Loading...</div>;
  if (error) return <div className="py-6 text-center text-red-600">Failed to load</div>;

  const searchByPhone = async () => {
    if (!phone) return;
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/mobile-money/track/${encodeURIComponent(phone)}`);
    if (res.ok) {
      setResults(await res.json());
    }
  };

  const data = results ?? listMine;

  return (
    <div className="max-w-3xl mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle>Mobile Money Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-4">
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Track with phone number (e.g. 024XXXXXXX)" />
            <Button onClick={searchByPhone}>Track</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Ref</th>
                  <th className="text-left py-3 px-4">Type</th>
                  <th className="text-left py-3 px-4">Network</th>
                  <th className="text-left py-3 px-4">Amount</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Assigned</th>
                </tr>
              </thead>
              <tbody>
                {data.map((r: any) => (
                  <tr key={r._id} className="border-b">
                    <td className="py-3 px-4 font-mono text-sm">#{r._id.slice(-6)}</td>
                    <td className="py-3 px-4 capitalize">{r.type}</td>
                    <td className="py-3 px-4">{r.network}</td>
                    <td className="py-3 px-4 font-semibold">₵{r.amount.toFixed(2)}</td>
                    <td className="py-3 px-4 capitalize">{r.status.replace('_', ' ')}</td>
                    <td className="py-3 px-4">{r.deliveryPersonnel ? r.deliveryPersonnel.name : '-'}</td>
                  </tr>
                ))}
                {data.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-gray-500">No requests yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MobileMoneyStatusPage;


