"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DemoPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/30 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">Choose Your Style</h1>
          <p className="text-muted-foreground text-lg">
            Compare different design styles inspired by Uniswap and Jupiter
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Style 1: Uniswap */}
          <Card className="border-2 border-purple-500/30 hover:border-purple-500/50 transition-all">
            <CardHeader>
              <CardTitle className="text-2xl">Style 1: Uniswap-Inspired</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  <strong>Features:</strong>
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Gradients animés (violet/bleu/rose)</li>
                  <li>Glassmorphism avec backdrop blur</li>
                  <li>Animations fluides et subtiles</li>
                  <li>Design épuré mais impactant</li>
                  <li>Background avec patterns animés</li>
                </ul>
              </div>
              <div className="pt-4">
                <Link href="/demo/uniswap">
                  <Button className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600">
                    View Style 1
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Style 2: Jupiter */}
          <Card className="border-2 border-indigo-500/30 hover:border-indigo-500/50 transition-all">
            <CardHeader>
              <CardTitle className="text-2xl">Style 2: Jupiter-Inspired</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  <strong>Features:</strong>
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Dark futuriste avec accents néon</li>
                  <li>Effets de glow et shadows</li>
                  <li>Animations plus marquées</li>
                  <li>Style tech/cyber</li>
                  <li>Gradients radiaux animés</li>
                </ul>
              </div>
              <div className="pt-4">
                <Link href="/demo/jupiter">
                  <Button className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700">
                    View Style 2
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="text-center pt-8">
          <Button variant="outline" onClick={() => router.push("/")}>
            Back to Current Design
          </Button>
        </div>
      </div>
    </div>
  );
}
