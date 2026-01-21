"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, X } from "lucide-react";
import { useStore } from "@/lib/store";
import type { TeamMember } from "@/types";

interface TeamSetupStepProps {
  onNext: () => void;
  onSkip: () => void;
}

interface TeamMemberForm {
  id: string;
  name: string;
  capital: string; // String for input, will be parsed to number
}

export function TeamSetupStep({ onNext, onSkip }: TeamSetupStepProps) {
  const { addTeamMember, solPriceUSD } = useStore();
  const [members, setMembers] = useState<TeamMemberForm[]>([
    { id: crypto.randomUUID(), name: "", capital: "" }
  ]);

  const addMemberField = () => {
    if (members.length >= 10) {
      alert("Maximum 10 team members allowed");
      return;
    }
    setMembers([...members, { id: crypto.randomUUID(), name: "", capital: "" }]);
  };

  const removeMemberField = (id: string) => {
    if (members.length > 1) {
      setMembers(members.filter(m => m.id !== id));
    }
  };

  const updateMember = (id: string, field: "name" | "capital", value: string) => {
    setMembers(members.map(m => 
      m.id === id ? { ...m, [field]: value } : m
    ));
  };

  const calculateTotal = () => {
    return members.reduce((sum, m) => {
      const capital = parseFloat(m.capital) || 0;
      return sum + capital;
    }, 0);
  };

  const handleContinue = () => {
    // Validate and save team members
    const validMembers = members.filter(m => {
      const capital = parseFloat(m.capital);
      return m.name.trim() !== "" && !isNaN(capital) && capital >= 0.01;
    });

    if (validMembers.length === 0) {
      alert("Please add at least one valid team member (name + capital ≥ 0.01 SOL)");
      return;
    }

    // Save to store
    validMembers.forEach(m => {
      const teamMember: TeamMember = {
        id: crypto.randomUUID(),
        name: m.name.trim(),
        capital: parseFloat(m.capital)
      };
      addTeamMember(teamMember);
    });

    onNext();
  };

  const totalSOL = calculateTotal();
  const totalUSD = totalSOL * solPriceUSD;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">Team Setup (Optional)</h2>
        <p className="text-muted-foreground">
          Add team members and their capital contributions. Skip if working solo.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
          <CardDescription>
            Add 1-10 team members with their SOL capital (minimum 0.01 SOL per member)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {members.map((member, index) => (
            <div key={member.id} className="flex gap-3 items-start p-4 border rounded-lg">
              <div className="flex-1 space-y-3">
                <div className="space-y-2">
                  <Label htmlFor={`name-${member.id}`}>
                    Name/Username
                  </Label>
                  <Input
                    id={`name-${member.id}`}
                    placeholder="e.g., John Doe"
                    value={member.name}
                    onChange={(e) => updateMember(member.id, "name", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`capital-${member.id}`}>
                    Capital (SOL)
                  </Label>
                  <div className="flex gap-2 items-center">
                    <Input
                      id={`capital-${member.id}`}
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="e.g., 10"
                      value={member.capital}
                      onChange={(e) => updateMember(member.id, "capital", e.target.value)}
                      className="flex-1"
                    />
                    <span className="text-sm text-muted-foreground whitespace-nowrap">
                      ≈ ${((parseFloat(member.capital) || 0) * solPriceUSD).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="mt-8"
                onClick={() => removeMemberField(member.id)}
                disabled={members.length === 1}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={addMemberField}
            className="w-full"
            disabled={members.length >= 10}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Team Member {members.length >= 10 && "(Max reached)"}
          </Button>

          {totalSOL > 0 && (
            <div className="pt-4 border-t">
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Total Capital:</span>
                <span>
                  {totalSOL.toFixed(2)} SOL
                  <span className="text-muted-foreground font-normal text-sm ml-2">
                    (${totalUSD.toFixed(2)} USD)
                  </span>
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Initial pool at ${solPriceUSD}/SOL
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between gap-4">
        <Button type="button" variant="outline" onClick={onSkip} size="lg">
          Skip This Step
        </Button>
        <Button onClick={handleContinue} size="lg">
          Continue to Wallets
        </Button>
      </div>
    </div>
  );
}
