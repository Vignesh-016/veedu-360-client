import { useState } from 'react';
import { ManagementPlan } from '../lib/types';
import { IconUserCheck, IconFileCheck, IconTools, IconHelpCircle, IconTag, IconChevronDown, IconChevronUp } from '@tabler/icons-react';
const hasSpecialOffer = false;
const REGULAR_MANAGEMENT_PLAN_PRICE = 1000;

const formatRupees = (amount: number) => `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

interface ServicePlanCardProps {
    plan: ManagementPlan;
    highlight?: 'gold' | 'silver';
    showIcon?: boolean;
    selected?: boolean;
    disabled?: boolean;
    className?: string;
    onSelect?: () => void;
    compact?: boolean;
}

const getPlanIcon = (name: string, index: number) => {
    const lowerName = name.toLowerCase();
    const iconClass = "w-5 h-5 text-[#2C4964] group-hover:text-white transition-colors duration-300";

    if (lowerName.includes('tenant') || lowerName.includes('placement')) {
        return <IconUserCheck className={iconClass} stroke={1.8} />;
    } else if (lowerName.includes('rent') || lowerName.includes('agreement')) {
        return <IconFileCheck className={iconClass} stroke={1.8} />;
    } else if (lowerName.includes('full') || lowerName.includes('stack') || lowerName.includes('complete')) {
        return <IconTools className={iconClass} stroke={1.8} />;
    } else if (lowerName.includes('why') || lowerName.includes('choose')) {
        return <IconHelpCircle className={iconClass} stroke={1.8} />;
    }
    const icons = [
        <IconUserCheck className={iconClass} stroke={1.8} />,
        <IconFileCheck className={iconClass} stroke={1.8} />,
        <IconTools className={iconClass} stroke={1.8} />,
        <IconHelpCircle className={iconClass} stroke={1.8} />
    ];
    return icons[index % icons.length];
};

const parseFeatures = (description: string): string[] => {
    if (!description) return [];
    return description
        .split('\n')
        .flatMap(line => line.split(/\s*\+\s*/))
        .map(f => f.trim().replace(/^\s*["“]+|["”]+\s*$/g, '').replace(/\bEnd\s+to\s+End\b/gi, 'End-to-End').replace(/^Low\s+monthly\s+percentage$/i, 'Competitive monthly management fee'))
        .filter(Boolean);
};

const getPlanContent = (description: string | null) => {
    const lines = (description || '').split('\n');
    const buttonLine = lines.find(line => /^button\s*:/i.test(line.trim()));
    const subtitleLine = lines.find(line => /^subtitle\s*:/i.test(line.trim()));
    return {
        subtitle: subtitleLine?.replace(/^subtitle\s*:/i, '').trim() || '',
        features: parseFeatures(lines.filter(line => !/^button\s*:/i.test(line.trim()) && !/^subtitle\s*:/i.test(line.trim())).join('\n')),
        buttonText: buttonLine?.replace(/^button\s*:/i, '').trim() || 'Learn More & Select'
    };
};

function ServicePlanCard({ plan, showIcon = true, selected = false, disabled = false, className = '', onSelect, compact = false }: ServicePlanCardProps) {
    const [expanded, setExpanded] = useState(false);
    const { subtitle, features: rawFeatures, buttonText } = getPlanContent(plan.description);
    const postPrice = Number(plan.post_price) || 0;
    const configuredFreeButton = /^processing\s*fee\s*[-:–—:·]\s*free$/i.test(buttonText);
    const hasStrikePrice = Number((plan as any).strike_price) > 0;
    const collapsedFeatureCount = 3;
    const isCostFeature = (feature: string) => feature.split(':', 1)[0].trim().toLowerCase().includes('cost');
    const collapsibleFeatureCount = rawFeatures.filter(feature => !isCostFeature(feature)).length;
    const hasMoreFeatures = compact && collapsibleFeatureCount > collapsedFeatureCount;
    const visibleFeatures = hasMoreFeatures && !expanded
        ? rawFeatures.filter((feature, index) => index < collapsedFeatureCount || isCostFeature(feature))
        : rawFeatures;

    return (
        <div
            onClick={!disabled ? onSelect : undefined}
            className={`relative flex flex-col h-full ${compact ? 'min-h-[470px]' : 'min-h-[500px]'} rounded-2xl border transition-all duration-500 hover:-translate-y-1.5 group overflow-hidden
                            ${selected
                                ? 'border-[#2C4964] bg-[#2C4964] text-white ring-2 ring-[#2C4964]/30 ring-offset-2 shadow-[0_16px_35px_rgba(44,73,100,0.25)]'
                                : 'border-slate-200 bg-white backdrop-blur-xl hover:bg-white/30 hover:backdrop-blur-2xl hover:border-white hover:shadow-[0_20px_45px_rgba(44,73,100,0.14)] shadow-[0_10px_30px_rgba(0,0,0,0.04)]'
                            } ${disabled ? 'opacity-70' : 'cursor-pointer'} ${className}`}
            style={{ fontFamily: "'Outfit', 'Inter', sans-serif" }}
        >
            {/* Header Section with glass styling */}
            <div className={`relative flex min-h-[126px] items-center p-5 pb-4 border-b transition-all duration-300 ${selected ? 'border-white/20 bg-white/10' : 'border-slate-100 bg-slate-50/70'}`}>
                <div className={`flex items-center ${showIcon ? 'gap-3.5' : ''}`}>
                    {showIcon && <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 shadow-sm group-hover:shadow-md ${selected ? 'bg-white/20' : 'bg-slate-100/80 group-hover:bg-[#2C4964]'}`}>
                        {getPlanIcon(plan.name, Array.from(plan.name).reduce((total, character) => total + character.charCodeAt(0), 0))}
                    </div>}
                    <div className="flex-1">
                        <h3 className={`text-base md:text-lg font-semibold leading-snug tracking-tight transition-colors ${selected ? 'text-white' : 'text-gray-800 group-hover:text-[#2C4964]'}`}>
                            {plan.name}
                        </h3>
                        {subtitle && <p className={`mt-1 text-xs md:text-sm leading-relaxed ${selected ? 'text-white/80' : 'text-gray-600'}`}>{subtitle}</p>}
                        {plan.document_processing_fee_enabled && postPrice > 0 && (
                            <span className="hidden" aria-hidden="true">
                                <IconFileCheck size={13} /> Document charges apply · ₹{Number(plan.post_price).toFixed(2)}
                            </span>
                        )}
                        {plan.document_processing_fee_enabled && postPrice > 0 && (
                            <div className="hidden mt-3 flex flex-wrap items-center gap-2">
                                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${selected ? 'border-white/30 bg-white/15 text-white' : 'border-[#2C4964]/20 bg-white text-[#2C4964]'}`}>
                                    <IconFileCheck size={13} /> Processing fee · {formatRupees(postPrice)}
                                </span>
                                {hasSpecialOffer && (
                                    <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${selected ? 'text-white' : 'text-[#2C4964]'}`}>
                                        <IconTag size={13} /> Offer price <span>{formatRupees(postPrice)}</span><span className={`font-medium line-through ${selected ? 'text-white/50' : 'text-slate-400'}`}>{formatRupees(REGULAR_MANAGEMENT_PLAN_PRICE)}</span>
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="flex min-h-[220px] flex-1 flex-col p-5 space-y-2.5 overflow-hidden">
                {visibleFeatures.map((feature, idx) => {
                    const colonIndex = feature.indexOf(':');
                    let titlePart = '';
                    let bodyPart = feature;

                    if (colonIndex !== -1) {
                        titlePart = feature.substring(0, colonIndex).trim();
                        bodyPart = feature.substring(colonIndex + 1).trim();
                    }

                    const isCostLine = titlePart.toLowerCase().includes('cost');

                    if (titlePart && !bodyPart) {
                        return (
                            <div key={idx} className="pt-0.5">
                                    <p className={`text-xs md:text-sm font-semibold leading-relaxed tracking-tight transition-colors ${selected ? 'text-white' : 'text-gray-800 group-hover:text-[#2C4964]'}`}>
                                    {titlePart}
                                </p>
                            </div>
                        );
                    }

                    if (isCostLine) {
                        return (
                            <div 
                                key={idx} 
                                className={`p-3 rounded-xl border backdrop-blur-sm transition-all duration-300 mt-auto ${selected ? 'border-white/20 bg-white/10' : 'border-[#2C4964]/10 bg-[#2C4964]/5 group-hover:bg-white/60 group-hover:border-[#2C4964]/20'}`}
                            >
                                <p className="text-xs md:text-sm leading-relaxed flex flex-wrap items-center gap-1.5">
                                    <span className={`font-semibold text-xs tracking-wider uppercase ${selected ? 'text-white' : 'text-[#2C4964]'}`}>
                                        {isCostLine ? titlePart : `${titlePart}:`}
                                    </span>
                                    <span className={`font-medium transition-colors ${selected ? 'text-white/90' : 'text-[#2C4964] group-hover:text-gray-900'}`}>
                                        {bodyPart}
                                    </span>
                                </p>
                            </div>
                        );
                    }

                    return (
                        <div key={idx} className="flex items-start gap-2.5">
                            <div className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 transition-all duration-300 ${selected ? 'bg-white/60' : 'bg-[#2C4964]/40 group-hover:bg-[#2C4964]'}`} />
                            <div className="flex-1">
                                {titlePart ? (
                                    <p className="text-xs md:text-sm leading-relaxed">
                                        <span className={`font-semibold tracking-tight block mb-0.5 transition-colors ${selected ? 'text-white' : 'text-gray-800 group-hover:text-[#2C4964]'}`}>
                                            {titlePart}
                                        </span>
                                        <span className={`font-normal transition-colors ${selected ? 'text-white/80' : 'text-gray-600 group-hover:text-gray-700'}`}>
                                            {bodyPart}
                                        </span>
                                    </p>
                                ) : (
                                    <p className={`text-xs md:text-sm font-normal leading-relaxed transition-colors ${selected ? 'text-white/80' : 'text-gray-600 group-hover:text-gray-700'}`}>{bodyPart}</p>
                                )}
                            </div>
                        </div>
                    );
                })}

                {hasMoreFeatures && (
                    <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={(event) => {
                            event.stopPropagation();
                            setExpanded(current => !current);
                        }}
                        className={`inline-flex items-center gap-1.5 self-start rounded-full border px-3.5 py-2 text-sm font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${selected ? 'border-white/50 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-white' : 'border-[#2C4964]/25 bg-white text-[#2C4964] shadow-sm hover:border-[#2C4964]/50 hover:bg-[#2C4964]/5 hover:shadow focus-visible:ring-[#2C4964]'}`}
                    >
                        {expanded ? <IconChevronUp size={16} aria-hidden="true" /> : <IconChevronDown size={16} aria-hidden="true" />}
                        {expanded ? 'Show less' : 'Read more'}
                    </button>
                )}
            </div>

            {/* CTA Button Section */}
            <div className="p-5 pt-0 mt-auto">
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onSelect?.();
                    }}
                    disabled={disabled}
                    className={`w-full rounded-xl py-3 text-xs font-semibold tracking-wider uppercase shadow-sm transition-all duration-300 active:scale-[0.99] ${selected ? 'bg-white text-[#2C4964] ring-2 ring-white/20 hover:bg-white/90' : 'bg-[#2C4964] text-white hover:bg-[#1e3347] hover:shadow-md'}`}
                >
                    {configuredFreeButton ? (
                        <span className="flex items-baseline justify-center gap-2 normal-case tracking-normal">
                            <span className="text-[11px] font-medium uppercase tracking-wide opacity-80" title="One-time document processing fee">One-time processing fee</span>
                            <span className="text-lg font-bold">Free</span>
                        </span>
                    ) : plan.document_processing_fee_enabled && postPrice > 0 ? (
                        <span className="flex items-baseline justify-center gap-2 normal-case tracking-normal">
                            <span className="text-[11px] font-medium uppercase tracking-wide opacity-80" title="One-time document processing fee">One-time processing fee</span>
                            <span className="text-lg font-bold">{formatRupees(postPrice)}</span>
                            {hasStrikePrice && <span className="text-xs font-normal line-through opacity-70">{formatRupees(Number((plan as any).strike_price))}</span>}
                        </span>
                    ) : buttonText !== 'Learn More & Select' ? buttonText : 'Select Plan'}
                </button>
            </div>
        </div>
    );
}

export default ServicePlanCard;
