"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Plus, Trash2, Save } from "lucide-react";
import Link from "next/link";

interface PersonalInfo {
  yourName: string;
  yourAge: number;
  yourRetirementAge: number;
  yourAnnualCompensation: number;
  yourAnnualIncreasePercent: number;
  spouseName: string;
  spouseAge: number;
  spouseRetirementAge: number;
  spouseAnnualCompensation: number;
  spouseAnnualIncreasePercent: number;
  lifeExpectancy: number;
}

interface Child {
  id: string;
  name: string;
  currentAge: number;
  collegeStartAge: number;
  collegeYears: number;
  annualCost: number;
}

interface FinancialAssumptions {
  currentAnnualSpending: number;
  retirementAnnualSpending: number;
  inflationRate: number;
  preRetirementReturn: number;
  postRetirementReturn: number;
}

interface OneTimeEvent {
  id: string;
  name: string;
  year: number;
  amount: number;
  type: "income" | "expense";
}

export default function PlannerPage() {
  const currentYear = new Date().getFullYear();
  const [configId, setConfigId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    yourName: "",
    yourAge: 0,
    yourRetirementAge: 65,
    yourAnnualCompensation: 0,
    yourAnnualIncreasePercent: 3.0,
    spouseName: "",
    spouseAge: 0,
    spouseRetirementAge: 65,
    spouseAnnualCompensation: 0,
    spouseAnnualIncreasePercent: 3.0,
    lifeExpectancy: 95,
  });

  const [children, setChildren] = useState<Child[]>([]);
  const [financialAssumptions, setFinancialAssumptions] =
    useState<FinancialAssumptions>({
      currentAnnualSpending: 0,
      retirementAnnualSpending: 0,
      inflationRate: 2.5,
      preRetirementReturn: 7.0,
      postRetirementReturn: 5.0,
    });
  const [oneTimeEvents, setOneTimeEvents] = useState<OneTimeEvent[]>([]);

  // Load configuration on mount
  useEffect(() => {
    loadConfiguration();
  }, []);

  const loadConfiguration = async () => {
    try {
      const response = await fetch("/api/planner/config");
      const config = await response.json();

      if (config) {
        setConfigId(config.id);
        setPersonalInfo({
          yourName: config.yourName || "",
          yourAge: config.yourAge || 0,
          yourRetirementAge: config.yourRetirementAge || 65,
          yourAnnualCompensation: config.yourAnnualCompensation || 0,
          yourAnnualIncreasePercent: config.yourAnnualIncreasePercent || 3.0,
          spouseName: config.spouseName || "",
          spouseAge: config.spouseAge || 0,
          spouseRetirementAge: config.spouseRetirementAge || 65,
          spouseAnnualCompensation: config.spouseAnnualCompensation || 0,
          spouseAnnualIncreasePercent: config.spouseAnnualIncreasePercent || 3.0,
          lifeExpectancy: config.lifeExpectancy || 95,
        });
        setFinancialAssumptions({
          currentAnnualSpending: config.currentAnnualSpending || 0,
          retirementAnnualSpending: config.retirementAnnualSpending || 0,
          inflationRate: config.inflationRate || 2.5,
          preRetirementReturn: config.preRetirementReturn || 7.0,
          postRetirementReturn: config.postRetirementReturn || 5.0,
        });
        setChildren(
          config.children.map((child: any) => ({
            id: child.id.toString(),
            name: child.name,
            currentAge: child.currentAge,
            collegeStartAge: child.collegeStartAge,
            collegeYears: child.collegeYears,
            annualCost: child.annualCost,
          }))
        );
        setOneTimeEvents(
          config.oneTimeEvents.map((event: any) => ({
            id: event.id.toString(),
            name: event.name,
            year: event.year,
            amount: event.amount,
            type: event.type,
          }))
        );
      }
    } catch (error) {
      console.error("Error loading configuration:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveConfiguration = async () => {
    setSaving(true);
    try {
      const response = await fetch("/api/planner/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: configId,
          name: "Default Configuration",
          isDefault: true,
          personalInfo,
          financialAssumptions,
          children: children.map((c) => ({
            name: c.name,
            currentAge: c.currentAge,
            collegeStartAge: c.collegeStartAge,
            collegeYears: c.collegeYears,
            annualCost: c.annualCost,
          })),
          oneTimeEvents: oneTimeEvents.map((e) => ({
            name: e.name,
            year: e.year,
            amount: e.amount,
            type: e.type,
          })),
        }),
      });

      const config = await response.json();
      setConfigId(config.id);
      alert("Configuration saved successfully!");
    } catch (error) {
      console.error("Error saving configuration:", error);
      alert("Failed to save configuration");
    } finally {
      setSaving(false);
    }
  };

  const addChild = () => {
    setChildren([
      ...children,
      {
        id: Date.now().toString(),
        name: "",
        currentAge: 0,
        collegeStartAge: 18,
        collegeYears: 4,
        annualCost: 0,
      },
    ]);
  };

  const removeChild = (id: string) => {
    setChildren(children.filter((c) => c.id !== id));
  };

  const updateChild = (id: string, field: keyof Child, value: any) => {
    setChildren(
      children.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const addEvent = () => {
    setOneTimeEvents([
      ...oneTimeEvents,
      {
        id: Date.now().toString(),
        name: "",
        year: currentYear,
        amount: 0,
        type: "expense",
      },
    ]);
  };

  const removeEvent = (id: string) => {
    setOneTimeEvents(oneTimeEvents.filter((e) => e.id !== id));
  };

  const updateEvent = (id: string, field: keyof OneTimeEvent, value: any) => {
    setOneTimeEvents(
      oneTimeEvents.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  };

  const handleRunProjection = async () => {
    // TODO: Call API endpoint to run projection
    console.log("Running projection with:", {
      personalInfo,
      children,
      financialAssumptions,
      oneTimeEvents,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-2xl text-gray-600">Loading configuration...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-blue-600 hover:text-blue-800 transition"
            >
              <ArrowLeft size={24} />
            </Link>
            <h1 className="text-3xl font-bold text-gray-800">
              Retirement Planner
            </h1>
          </div>
          <div className="flex gap-3">
            <button
              onClick={saveConfiguration}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Configuration"}
            </button>
            <button
              onClick={handleRunProjection}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              Run Projection
            </button>
          </div>
        </div>

        {/* Personal Information */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Personal Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* You */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700 border-b pb-2">You</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={personalInfo.yourName}
                  onChange={(e) =>
                    setPersonalInfo({ ...personalInfo, yourName: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Age
                </label>
                <input
                  type="number"
                  value={personalInfo.yourAge || ""}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      yourAge: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="45"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Retirement Age
                </label>
                <input
                  type="number"
                  value={personalInfo.yourRetirementAge || ""}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      yourRetirementAge: parseInt(e.target.value) || 65,
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="65"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Annual Compensation (Pre-Tax)
                </label>
                <input
                  type="number"
                  value={personalInfo.yourAnnualCompensation || ""}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      yourAnnualCompensation: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="150000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Annual Increase (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={personalInfo.yourAnnualIncreasePercent || ""}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      yourAnnualIncreasePercent: parseFloat(e.target.value) || 3.0,
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="3.0"
                />
              </div>
            </div>

            {/* Spouse */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700 border-b pb-2">
                Spouse
              </h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={personalInfo.spouseName}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      spouseName: e.target.value,
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Spouse name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Age
                </label>
                <input
                  type="number"
                  value={personalInfo.spouseAge || ""}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      spouseAge: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="43"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Retirement Age
                </label>
                <input
                  type="number"
                  value={personalInfo.spouseRetirementAge || ""}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      spouseRetirementAge: parseInt(e.target.value) || 65,
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="65"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Annual Compensation (Pre-Tax)
                </label>
                <input
                  type="number"
                  value={personalInfo.spouseAnnualCompensation || ""}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      spouseAnnualCompensation: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="100000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Annual Increase (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={personalInfo.spouseAnnualIncreasePercent || ""}
                  onChange={(e) =>
                    setPersonalInfo({
                      ...personalInfo,
                      spouseAnnualIncreasePercent: parseFloat(e.target.value) || 3.0,
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="3.0"
                />
              </div>
            </div>

            {/* Life Expectancy */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Life Expectancy (planning horizon)
              </label>
              <input
                type="number"
                value={personalInfo.lifeExpectancy || ""}
                onChange={(e) =>
                  setPersonalInfo({
                    ...personalInfo,
                    lifeExpectancy: parseInt(e.target.value) || 95,
                  })
                }
                className="w-full max-w-xs border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="95"
              />
              <p className="text-sm text-gray-500 mt-1">
                Age to which we'll project your finances
              </p>
            </div>
          </div>
        </div>

        {/* Children & College */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">
              Children & College Planning
            </h2>
            <button
              onClick={addChild}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              <Plus size={16} />
              Add Child
            </button>
          </div>

          {children.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No children added yet. Click "Add Child" to start planning for
              college expenses.
            </p>
          ) : (
            <div className="space-y-4">
              {children.map((child) => (
                <div
                  key={child.id}
                  className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                >
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="font-semibold text-gray-700">Child</h3>
                    <button
                      onClick={() => removeChild(child.id)}
                      className="text-red-600 hover:text-red-800 transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Name
                      </label>
                      <input
                        type="text"
                        value={child.name}
                        onChange={(e) =>
                          updateChild(child.id, "name", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Child's name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Current Age
                      </label>
                      <input
                        type="number"
                        value={child.currentAge || ""}
                        onChange={(e) =>
                          updateChild(
                            child.id,
                            "currentAge",
                            parseInt(e.target.value) || 0
                          )
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="12"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        College Start Age
                      </label>
                      <input
                        type="number"
                        value={child.collegeStartAge || ""}
                        onChange={(e) =>
                          updateChild(
                            child.id,
                            "collegeStartAge",
                            parseInt(e.target.value) || 18
                          )
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="18"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Years of College
                      </label>
                      <input
                        type="number"
                        value={child.collegeYears || ""}
                        onChange={(e) =>
                          updateChild(
                            child.id,
                            "collegeYears",
                            parseInt(e.target.value) || 4
                          )
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="4"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Annual Cost (today's dollars)
                      </label>
                      <input
                        type="number"
                        value={child.annualCost || ""}
                        onChange={(e) =>
                          updateChild(
                            child.id,
                            "annualCost",
                            parseInt(e.target.value) || 0
                          )
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="50000"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Financial Assumptions */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Financial Assumptions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Annual Spending
              </label>
              <input
                type="number"
                value={financialAssumptions.currentAnnualSpending || ""}
                onChange={(e) =>
                  setFinancialAssumptions({
                    ...financialAssumptions,
                    currentAnnualSpending: parseInt(e.target.value) || 0,
                  })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="100000"
              />
              <p className="text-sm text-gray-500 mt-1">
                Your household's current annual expenses
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Retirement Annual Spending
              </label>
              <input
                type="number"
                value={financialAssumptions.retirementAnnualSpending || ""}
                onChange={(e) =>
                  setFinancialAssumptions({
                    ...financialAssumptions,
                    retirementAnnualSpending: parseInt(e.target.value) || 0,
                  })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="80000"
              />
              <p className="text-sm text-gray-500 mt-1">
                Expected annual spending in retirement
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Inflation Rate (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={financialAssumptions.inflationRate || ""}
                onChange={(e) =>
                  setFinancialAssumptions({
                    ...financialAssumptions,
                    inflationRate: parseFloat(e.target.value) || 2.5,
                  })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="2.5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pre-Retirement Return (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={financialAssumptions.preRetirementReturn || ""}
                onChange={(e) =>
                  setFinancialAssumptions({
                    ...financialAssumptions,
                    preRetirementReturn: parseFloat(e.target.value) || 7.0,
                  })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="7.0"
              />
              <p className="text-sm text-gray-500 mt-1">
                Expected portfolio return while working
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Post-Retirement Return (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={financialAssumptions.postRetirementReturn || ""}
                onChange={(e) =>
                  setFinancialAssumptions({
                    ...financialAssumptions,
                    postRetirementReturn: parseFloat(e.target.value) || 5.0,
                  })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="5.0"
              />
              <p className="text-sm text-gray-500 mt-1">
                Expected portfolio return in retirement
              </p>
            </div>
          </div>
        </div>

        {/* One-Time Events */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">
              One-Time Events
            </h2>
            <button
              onClick={addEvent}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              <Plus size={16} />
              Add Event
            </button>
          </div>

          {oneTimeEvents.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No events added yet. Add events like inheritances, home sales,
              large purchases, etc.
            </p>
          ) : (
            <div className="space-y-4">
              {oneTimeEvents.map((event) => (
                <div
                  key={event.id}
                  className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                >
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="font-semibold text-gray-700">Event</h3>
                    <button
                      onClick={() => removeEvent(event.id)}
                      className="text-red-600 hover:text-red-800 transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Event Name
                      </label>
                      <input
                        type="text"
                        value={event.name}
                        onChange={(e) =>
                          updateEvent(event.id, "name", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Home sale, inheritance, etc."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Year
                      </label>
                      <input
                        type="number"
                        value={event.year || ""}
                        onChange={(e) =>
                          updateEvent(
                            event.id,
                            "year",
                            parseInt(e.target.value) || currentYear
                          )
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder={currentYear.toString()}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Type
                      </label>
                      <select
                        value={event.type}
                        onChange={(e) =>
                          updateEvent(
                            event.id,
                            "type",
                            e.target.value as "income" | "expense"
                          )
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="income">Income</option>
                        <option value="expense">Expense</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Amount
                      </label>
                      <input
                        type="number"
                        value={event.amount || ""}
                        onChange={(e) =>
                          updateEvent(
                            event.id,
                            "amount",
                            parseInt(e.target.value) || 0
                          )
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="100000"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Run Projection Button (Bottom) */}
        <div className="flex justify-end gap-3">
          <button
            onClick={saveConfiguration}
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save size={20} />
            {saving ? "Saving..." : "Save Configuration"}
          </button>
          <button
            onClick={handleRunProjection}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold text-lg"
          >
            Run Projection
          </button>
        </div>
      </div>
    </div>
  );
}