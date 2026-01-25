"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/store";
import { Plus, X, Trash2, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/hooks/useToast";

interface TeamMemberForm {
  id?: string;
  name: string;
  capital: string;
}

interface EditTeamModalProps {
  open: boolean;
  onClose: () => void;
}

export function EditTeamModal({ open, onClose }: EditTeamModalProps) {
  const {
    teamMembers,
    loadTeamMembers,
    addTeamMember,
    updateTeamMember,
    removeTeamMember,
    solPriceUSD,
  } = useStore();
  const [members, setMembers] = useState<TeamMemberForm[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  // Initialize form with existing team members when modal opens
  useEffect(() => {
    if (open) {
      if (teamMembers.length > 0) {
        setMembers(
          teamMembers.map((m) => ({
            id: m.id,
            name: m.name,
            capital: m.capital.toString(),
          }))
        );
      } else {
        setMembers([{ name: "", capital: "" }]);
      }
    }
  }, [open, teamMembers]);

  const addMemberField = () => {
    if (members.length >= 10) {
      toast({
        title: "Maximum Reached",
        description: "Maximum 10 team members allowed",
        variant: "error",
      });
      return;
    }
    setMembers([...members, { name: "", capital: "" }]);
  };

  const removeMemberField = (index: number) => {
    if (members.length > 1) {
      setMembers(members.filter((_, i) => i !== index));
    }
  };

  const updateMember = (index: number, field: "name" | "capital", value: string) => {
    setMembers(
      members.map((m, i) => (i === index ? { ...m, [field]: value } : m))
    );
  };

  const calculateTotal = () => {
    return members.reduce((sum, m) => {
      const capital = parseFloat(m.capital) || 0;
      return sum + capital;
    }, 0);
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      // Validate all members
      const validMembers = members.filter((m) => {
        const capital = parseFloat(m.capital);
        return m.name.trim() !== "" && !isNaN(capital) && capital >= 0.01;
      });

      if (validMembers.length === 0) {
        toast({
          title: "Validation Error",
          description: "Please add at least one valid team member (name + capital ≥ 0.01 SOL)",
          variant: "error",
        });
        setIsSubmitting(false);
        return;
      }

      // Process each member
      for (const m of validMembers) {
        const capital = parseFloat(m.capital);

        if (m.id) {
          // Update existing member
          const existing = teamMembers.find((tm) => tm.id === m.id);
          if (
            existing &&
            (existing.name !== m.name.trim() || existing.capital !== capital)
          ) {
            await updateTeamMember(m.id, {
              name: m.name.trim(),
              capital: capital,
            });
          }
        } else {
          // Add new member
          await addTeamMember({
            name: m.name.trim(),
            capital: capital,
          });
        }
      }

      // Remove deleted members
      const existingIds = validMembers
        .map((m) => m.id)
        .filter(Boolean) as string[];
      const toDelete = teamMembers.filter((tm) => !existingIds.includes(tm.id));
      for (const member of toDelete) {
        await removeTeamMember(member.id);
      }

      await loadTeamMembers();

      toast({
        title: "Team Updated",
        description: "Team members have been saved successfully.",
        variant: "success",
      });

      onClose();
    } catch (error: any) {
      console.error("Error saving team members:", error);
      toast({
        title: "Save Failed",
        description: error?.message || "Failed to save team members. Please try again.",
        variant: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMember = async (id: string) => {
    if (!confirm("Are you sure you want to delete this team member?")) return;

    try {
      await removeTeamMember(id);
      await loadTeamMembers();
      toast({
        title: "Member Deleted",
        description: "Team member has been removed.",
        variant: "success",
      });
      // Update form state
      setMembers(members.filter((m) => m.id !== id));
    } catch (error: any) {
      toast({
        title: "Delete Failed",
        description: error?.message || "Failed to delete team member.",
        variant: "error",
      });
    }
  };

  const totalSOL = calculateTotal();
  const totalUSD = totalSOL * solPriceUSD;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto border border-indigo-500/20 bg-[#0f0f15]/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-white">
            Manage Team Members
          </DialogTitle>
          <DialogDescription className="text-indigo-200/70">
            Add, edit, or remove team members and their capital contributions
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {members.map((member, index) => (
            <div
              key={index}
              className="flex gap-3 items-start p-4 border border-indigo-500/20 rounded-lg bg-[#0a0a0f]/50 hover:bg-[#151520] transition-all"
            >
              <div className="flex-1 space-y-3">
                <div className="space-y-2">
                  <Label
                    htmlFor={`name-${index}`}
                    className="text-xs text-indigo-200/70"
                  >
                    Name/Username
                  </Label>
                  <Input
                    id={`name-${index}`}
                    placeholder="e.g., John Doe"
                    value={member.name}
                    onChange={(e) => updateMember(index, "name", e.target.value)}
                    className="bg-[#0a0a0f] border-indigo-500/30 text-white placeholder:text-indigo-200/40"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor={`capital-${index}`}
                    className="text-xs text-indigo-200/70"
                  >
                    Capital (SOL)
                  </Label>
                  <div className="flex gap-2 items-center">
                    <Input
                      id={`capital-${index}`}
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="e.g., 10"
                      value={member.capital}
                      onChange={(e) =>
                        updateMember(index, "capital", e.target.value)
                      }
                      className="flex-1 bg-[#0a0a0f] border-indigo-500/30 text-white placeholder:text-indigo-200/40"
                    />
                    <span className="text-xs text-indigo-200/60 whitespace-nowrap">
                      ≈ {formatCurrency((parseFloat(member.capital) || 0) * solPriceUSD)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2 pt-8">
                {member.id && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteMember(member.id!)}
                    className="h-8 w-8 text-indigo-300 hover:text-red-400 hover:bg-red-500/10"
                    title="Delete member"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeMemberField(index)}
                  disabled={members.length === 1}
                  className="h-8 w-8 text-indigo-300 hover:text-white hover:bg-indigo-500/20"
                  title="Remove field"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={addMemberField}
            className="w-full border-indigo-500/30 text-indigo-300 hover:text-white hover:bg-indigo-500/20 hover:border-indigo-500/50"
            disabled={members.length >= 10}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Team Member {members.length >= 10 && "(Max reached)"}
          </Button>

          {totalSOL > 0 && (
            <div className="pt-4 border-t border-indigo-500/20">
              <div className="flex justify-between items-center">
                <span className="text-sm text-indigo-200/70">Total Capital:</span>
                <div className="text-right">
                  <div className="text-lg font-bold text-white">
                    {totalSOL.toFixed(2)} SOL
                  </div>
                  <div className="text-xs text-indigo-200/60">
                    {formatCurrency(totalUSD)}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="border-indigo-500/30 text-indigo-300 hover:text-white hover:bg-indigo-500/20"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSubmitting}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white border-0 shadow-lg shadow-indigo-500/50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
