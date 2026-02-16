import { useState } from "react";
import { ArrowLeft, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ConfigSidebar } from "@/components/configuration/ConfigSidebar";
import { CalendarConfig } from "@/components/configuration/CalendarConfig";

type ConfigSection = 'night-hours' | 'calendar' | 'planning-types';

export default function Configuration() {
  const [activeSection, setActiveSection] = useState<ConfigSection>('calendar');

  const renderContent = () => {
    switch (activeSection) {
      case 'calendar':
        return <CalendarConfig />;
      case 'night-hours':
      case 'planning-types':
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Settings className="h-16 w-16 text-muted-foreground/30 mb-4" />
            <h2 className="text-xl font-semibold text-muted-foreground">
              Šī sadaļa tiek izstrādāta
            </h2>
            <p className="text-muted-foreground mt-2">
              Drīzumā būs pieejama
            </p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center gap-4 px-6">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Atpakaļ
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold">Konfigurācijas serviss</h1>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex h-[calc(100vh-3.5rem)]">
        <ConfigSidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
        />
        <main className="flex-1 overflow-auto p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
