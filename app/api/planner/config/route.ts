import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - Load planner configuration (default or specific)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const configId = searchParams.get("id");

    let config;

    if (configId) {
      // Load specific configuration
      config = await prisma.plannerConfig.findUnique({
        where: { id: parseInt(configId) },
        include: {
          children: true,
          oneTimeEvents: true,
        },
      });
    } else {
      // Load default configuration
      config = await prisma.plannerConfig.findFirst({
        where: { isDefault: true },
        include: {
          children: true,
          oneTimeEvents: true,
        },
      });

      // If no default config exists, create one
      if (!config) {
        config = await prisma.plannerConfig.create({
          data: {
            isDefault: true,
            name: "Default Configuration",
          },
          include: {
            children: true,
            oneTimeEvents: true,
          },
        });
      }
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error("Error loading planner config:", error);
    return NextResponse.json(
      { error: "Failed to load configuration" },
      { status: 500 }
    );
  }
}

// POST - Save planner configuration
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      id,
      name,
      isDefault,
      personalInfo,
      financialAssumptions,
      children,
      oneTimeEvents,
    } = body;

    // If updating existing config
    if (id) {
      // Delete existing children and events, then recreate them
      await prisma.child.deleteMany({
        where: { plannerConfigId: id },
      });
      await prisma.oneTimeEvent.deleteMany({
        where: { plannerConfigId: id },
      });

      const config = await prisma.plannerConfig.update({
        where: { id },
        data: {
          name: name || "Default Configuration",
          isDefault: isDefault || false,
          yourName: personalInfo.yourName,
          yourAge: personalInfo.yourAge,
          yourRetirementAge: personalInfo.yourRetirementAge,
          yourAnnualCompensation: personalInfo.yourAnnualCompensation,
          yourAnnualIncreasePercent: personalInfo.yourAnnualIncreasePercent,
          spouseName: personalInfo.spouseName,
          spouseAge: personalInfo.spouseAge,
          spouseRetirementAge: personalInfo.spouseRetirementAge,
          spouseAnnualCompensation: personalInfo.spouseAnnualCompensation,
          spouseAnnualIncreasePercent: personalInfo.spouseAnnualIncreasePercent,
          lifeExpectancy: personalInfo.lifeExpectancy,
          currentAnnualSpending: financialAssumptions.currentAnnualSpending,
          retirementAnnualSpending:
            financialAssumptions.retirementAnnualSpending,
          inflationRate: financialAssumptions.inflationRate,
          preRetirementReturn: financialAssumptions.preRetirementReturn,
          postRetirementReturn: financialAssumptions.postRetirementReturn,
          children: {
            create: children.map((child: any) => ({
              name: child.name,
              currentAge: child.currentAge,
              collegeStartAge: child.collegeStartAge,
              collegeYears: child.collegeYears,
              annualCost: child.annualCost,
            })),
          },
          oneTimeEvents: {
            create: oneTimeEvents.map((event: any) => ({
              name: event.name,
              year: event.year,
              amount: event.amount,
              type: event.type,
            })),
          },
        },
        include: {
          children: true,
          oneTimeEvents: true,
        },
      });

      return NextResponse.json(config);
    }

    // If creating new config
    const config = await prisma.plannerConfig.create({
      data: {
        name: name || "Default Configuration",
        isDefault: isDefault || false,
        yourName: personalInfo.yourName,
        yourAge: personalInfo.yourAge,
        yourRetirementAge: personalInfo.yourRetirementAge,
        yourAnnualCompensation: personalInfo.yourAnnualCompensation,
        yourAnnualIncreasePercent: personalInfo.yourAnnualIncreasePercent,
        spouseName: personalInfo.spouseName,
        spouseAge: personalInfo.spouseAge,
        spouseRetirementAge: personalInfo.spouseRetirementAge,
        spouseAnnualCompensation: personalInfo.spouseAnnualCompensation,
        spouseAnnualIncreasePercent: personalInfo.spouseAnnualIncreasePercent,
        lifeExpectancy: personalInfo.lifeExpectancy,
        currentAnnualSpending: financialAssumptions.currentAnnualSpending,
        retirementAnnualSpending:
          financialAssumptions.retirementAnnualSpending,
        inflationRate: financialAssumptions.inflationRate,
        preRetirementReturn: financialAssumptions.preRetirementReturn,
        postRetirementReturn: financialAssumptions.postRetirementReturn,
        children: {
          create: children.map((child: any) => ({
            name: child.name,
            currentAge: child.currentAge,
            collegeStartAge: child.collegeStartAge,
            collegeYears: child.collegeYears,
            annualCost: child.annualCost,
          })),
        },
        oneTimeEvents: {
          create: oneTimeEvents.map((event: any) => ({
            name: event.name,
            year: event.year,
            amount: event.amount,
            type: event.type,
          })),
        },
      },
      include: {
        children: true,
        oneTimeEvents: true,
      },
    });

    return NextResponse.json(config);
  } catch (error) {
    console.error("Error saving planner config:", error);
    return NextResponse.json(
      { error: "Failed to save configuration" },
      { status: 500 }
    );
  }
}