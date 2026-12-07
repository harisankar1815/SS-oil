import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Truck,
  Package,
  CheckCircle2,
  Clock,
  Phone,
  MessageCircle,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  Building,
  Home,
  Navigation,
  RefreshCw,
} from 'lucide-react';
import { PlacedOrder } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface OrderTrackingModalProps {
  isOpen: boolean;
  order: PlacedOrder | null;
  onClose: () => void;
}

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  isOpen,
  order,
  onClose,
}) => {
  const { language } = useLanguage();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedTime, setLastRefreshedTime] = useState<string>('Just now');

  useEffect(() => {
    if (isOpen) {
      setLastRefreshedTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    }
  }, [isOpen]);

  if (!isOpen || !order) return null;

  const handleRefreshStatus = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setLastRefreshedTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    }, 700);
  };

  // Determine realistic location stages based on order status and creation time
  const destinationCity = order.city || 'Tamil Nadu';
  const orderDate = new Date(order.createdAt);
  const now = new Date();
  const hoursSinceOrder = Math.max(0, (now.getTime() - orderDate.getTime()) / (1000 * 60 * 60));

  // Determine stage (1 to 4)
  let activeStage = 2; // Default: Dispatched / In Transit
  if (order.orderStatus === 'CANCELLED') {
    activeStage = 0;
  } else if (order.orderStatus === 'DELIVERED') {
    activeStage = 4;
  } else if (order.orderStatus === 'SHIPPED') {
    activeStage = hoursSinceOrder > 12 ? 3 : 2;
  } else if (order.orderStatus === 'PACKED') {
    activeStage = 1;
  } else {
    // PROCESSING
    activeStage = hoursSinceOrder > 1 ? 2 : 1;
  }

  // Realistic location description
  let currentLocationText = '';
  let currentLocationDetail = '';
  let trackingAWB = `SS-EXP-${order.orderNumber.replace(/[^0-9]/g, '').slice(-6) || '784201'}`;

  switch (activeStage) {
    case 1:
      currentLocationText = language === 'ta' ? 'சேலம் உற்பத்தி ஆலை (பேக்கிங் பிரிவு)' : 'Salem Mill & Quality Packing Unit';
      currentLocationDetail = language === 'ta'
        ? 'No. 42 செக்கு தெரு, சேலம் - வாகை மரச்செக்கில் பிழியப்பட்டு பேக்கிங் செய்யப்படுகிறது.'
        : 'SS OIL Mill, Chekku Street, Salem - Cold pressed below 38°C & packed with security seal.';
      break;
    case 2:
      currentLocationText = language === 'ta' ? 'சேலம் பிரதான நெடுஞ்சாலை விரைவு மையம் (NH-44)' : 'Salem Express Hub (NH-44 Highway Transit)';
      currentLocationDetail = language === 'ta'
        ? `சேலம் ஆலை மையத்திலிருந்து புறப்பட்டு, ${destinationCity} நோக்கி பயணிக்கிறது.`
        : `Dispatched from Salem facility, en route towards ${destinationCity} Hub.`;
      break;
    case 3:
      currentLocationText = language === 'ta' ? `${destinationCity} விநியோக மையம் (டெலிவரி தயார்)` : `${destinationCity} Regional Delivery Center`;
      currentLocationDetail = language === 'ta'
        ? `${destinationCity} மையத்திற்கு வந்துவிட்டது. உங்கள் முகவரிக்கு டெலிவரி செய்ய தயாராக உள்ளது.`
        : `Arrived at ${destinationCity} hub. Assigned to local delivery fleet for doorstep drop.`;
      break;
    case 4:
      currentLocationText = language === 'ta' ? `உங்கள் இல்லம் (${destinationCity})` : `Delivered to ${destinationCity}`;
      currentLocationDetail = language === 'ta'
        ? 'பொருட்கள் உங்களிடம் வெற்றிகரமாக ஒப்படைக்கப்பட்டது.'
        : 'Order successfully handed over to customer.';
      break;
    default:
      currentLocationText = language === 'ta' ? 'ஆர்டர் ரத்து செய்யப்பட்டுள்ளது' : 'Order Cancelled';
      currentLocationDetail = order.cancelReason || 'Customer requested cancellation';
  }

  const stages = [
    {
      step: 1,
      title: language === 'ta' ? 'ஆலையில் தயாரிப்பு & பேக்கிங்' : 'Mill Fresh Packing',
      location: 'Salem Mill Facility',
      time: orderDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      desc: language === 'ta' ? 'மரச்செக்கு எண்ணெய் தரப் பரிசோதனை முடிந்து சீல் வைக்கப்பட்டது' : 'Batch lab certified & packed in tamper-proof container',
      icon: Building,
      isDone: activeStage >= 1,
      isCurrent: activeStage === 1,
    },
    {
      step: 2,
      title: language === 'ta' ? 'சேலத்திலிருந்து புறப்பட்டது' : 'Dispatched from Salem',
      location: 'Salem NH-44 Express Hub',
      time: new Date(orderDate.getTime() + 2 * 3600 * 1000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      desc: language === 'ta' ? 'விரைவு சரக்கு வாகனத்தில் ஏற்றப்பட்டு புறப்பட்டது' : 'Direct express courier fleet dispatched with temperature control',
      icon: Truck,
      isDone: activeStage >= 2,
      isCurrent: activeStage === 2,
    },
    {
      step: 3,
      title: language === 'ta' ? `${destinationCity} மையத்தை அடைந்தது` : `In Transit to ${destinationCity}`,
      location: `${destinationCity} Hub`,
      time: language === 'ta' ? 'விரைவில்' : 'Next Hub',
      desc: language === 'ta' ? 'உள்ளூர் டெலிவரி மையத்தை நோக்கிப் பயணத்தில் உள்ளது' : 'Approaching local delivery hub near your address',
      icon: Navigation,
      isDone: activeStage >= 3,
      isCurrent: activeStage === 3,
    },
    {
      step: 4,
      title: language === 'ta' ? 'இல்லத்திற்கு நேரடி டெலிவரி' : 'Doorstep Handover',
      location: order.shippingAddress,
      time: language === 'ta' ? '24 - 48 மணி நேரத்தில்' : 'Within 24-48 hrs',
      desc: language === 'ta' ? 'உங்கள் இல்லத்திற்கு நேரடியாக வந்து சேரும்' : 'Direct doorstep delivery with safe zero-touch handover',
      icon: Home,
      isDone: activeStage >= 4,
      isCurrent: activeStage === 4,
    },
  ];

  const shareText = language === 'ta'
    ? `என் SS OIL மரச்செக்கு எண்ணெய் ஆர்டர் #${order.orderNumber} தற்போது சேலம்-லிருந்து வந்து கொண்டிருக்கிறது. டிராக்கிங்: ${trackingAWB}`
    : `Tracking my SS OIL order #${order.orderNumber} dispatched from Salem mill. AWB: ${trackingAWB}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-cream-200 overflow-hidden my-auto max-h-[94vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Header */}
        <div className="bg-gradient-to-r from-forest-950 via-forest-900 to-forest-950 text-white p-5 sm:p-6 relative shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-cream-200/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer z-10"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gold-400 text-forest-950 flex items-center justify-center font-black shadow-md shrink-0">
              <Truck className="w-6 h-6 text-forest-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-gold-400/20 text-gold-300 border border-gold-400/40">
                  {language === 'ta' ? 'நேரடி டெலிவரி டிராக்கிங்' : 'Live Delivery Tracking'}
                </span>
                <span className="text-xs text-cream-200/70">
                  #{order.orderNumber}
                </span>
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-white mt-1">
                {language === 'ta' ? 'உங்கள் எண்ணெய் எங்கு வருகிறது?' : 'Where is Your Order Right Now?'}
              </h3>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5 bg-[#FAF8F5]">

          {/* Current Live Status Card with Radar Pulsing Dot */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200 shadow-sm relative overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                    {language === 'ta' ? 'தற்போதைய லொகேஷன் (Live Location)' : 'Current Live Location'}
                  </span>
                </div>
                <h4 className="font-serif font-black text-lg sm:text-xl text-forest-950">
                  {currentLocationText}
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {currentLocationDetail}
                </p>
              </div>

              <button
                type="button"
                onClick={handleRefreshStatus}
                className="p-2 rounded-xl border border-stone-200 hover:border-forest-900 bg-stone-50 hover:bg-stone-100 text-stone-600 transition-all shrink-0 cursor-pointer shadow-2xs"
                title="Refresh Live Status"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-forest-900' : ''}`} />
              </button>
            </div>

            {/* AWB & Dispatch Details Pill */}
            <div className="mt-4 pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-stone-500 font-mono">
                <MapPin className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                <span>AWB: <strong className="text-forest-950">{trackingAWB}</strong></span>
              </div>
              <div className="text-[11px] text-stone-500">
                {language === 'ta' ? 'கடைசியாக புதுப்பிக்கப்பட்டது:' : 'Updated:'} <span className="font-semibold text-stone-700">{lastRefreshedTime}</span>
              </div>
            </div>
          </div>

          {/* Visual Route Map Banner (Salem Mill -> Destination City) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-forest-950 via-forest-900 to-forest-950 text-white shadow-md relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-gold-300 uppercase tracking-wider flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-gold-400" />
                {language === 'ta' ? 'சேலம் ஆலை வழித்தடம்' : 'Salem Mill Direct Highway Route'}
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                {language === 'ta' ? 'நேரடி ஆலை டெலிவரி' : 'Express Delivery'}
              </span>
            </div>

            {/* Interactive Progress Line */}
            <div className="relative my-4 px-2">
              <div className="h-2 bg-white/20 rounded-full w-full relative">
                <div
                  className="h-full bg-gradient-to-r from-gold-400 via-amber-300 to-emerald-400 rounded-full transition-all duration-700"
                  style={{
                    width: activeStage === 1 ? '25%' : activeStage === 2 ? '55%' : activeStage === 3 ? '85%' : '100%',
                  }}
                />
              </div>

              {/* Pins along route */}
              <div className="flex justify-between items-center -mt-3.5 px-1 text-xs">
                {/* Salem Mill */}
                <div className="flex flex-col items-center">
                  <div className="w-6 h-6 rounded-full bg-gold-400 text-forest-950 flex items-center justify-center font-bold text-[10px] shadow-md border-2 border-forest-950">
                    🏭
                  </div>
                  <span className="text-[10px] font-bold text-gold-300 mt-1">Salem Mill</span>
                </div>

                {/* Highway Transit */}
                <div className="flex flex-col items-center">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] shadow-md border-2 border-forest-950 ${
                    activeStage >= 2 ? 'bg-amber-400 text-forest-950 animate-pulse' : 'bg-white/30 text-white'
                  }`}>
                    🚚
                  </div>
                  <span className="text-[10px] font-bold text-stone-300 mt-1">NH-44 Hub</span>
                </div>

                {/* Regional Hub */}
                <div className="flex flex-col items-center">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] shadow-md border-2 border-forest-950 ${
                    activeStage >= 3 ? 'bg-emerald-400 text-forest-950' : 'bg-white/30 text-white'
                  }`}>
                    📍
                  </div>
                  <span className="text-[10px] font-bold text-stone-300 mt-1">{destinationCity} Hub</span>
                </div>

                {/* Customer Doorstep */}
                <div className="flex flex-col items-center">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] shadow-md border-2 border-forest-950 ${
                    activeStage >= 4 ? 'bg-emerald-500 text-white' : 'bg-white/30 text-white'
                  }`}>
                    🏠
                  </div>
                  <span className="text-[10px] font-bold text-stone-300 mt-1">{language === 'ta' ? 'இல்லம்' : 'Doorstep'}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-cream-100/90">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gold-400" />
                <span>{language === 'ta' ? 'எதிர்பார்க்கப்படும் வருகை:' : 'Estimated Delivery:'}</span>
              </span>
              <span className="font-bold text-gold-300">
                {language === 'ta' ? '24 முதல் 48 மணி நேரத்திற்குள்' : 'Within 24 to 48 Hours'}
              </span>
            </div>
          </div>

          {/* Detailed Timeline Steps */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-sm space-y-4">
            <h4 className="font-serif font-bold text-sm text-forest-950 pb-2 border-b border-stone-100 flex items-center justify-between">
              <span>{language === 'ta' ? 'டெலிவரி நிலை நிலவரங்கள்' : 'Tracking Activity Log'}</span>
              <span className="text-xs text-stone-400 font-sans font-normal">
                {stages.filter((s) => s.isDone).length} of 4 {language === 'ta' ? 'நிலைகள் நிறைவு' : 'completed'}
              </span>
            </h4>

            <div className="space-y-4 pl-1">
              {stages.map((st, idx) => {
                const IconComponent = st.icon;
                return (
                  <div key={st.step} className="flex gap-3.5 relative">
                    {/* Connecting Vertical Line */}
                    {idx < stages.length - 1 && (
                      <div
                        className={`absolute left-4 top-8 bottom-0 w-0.5 -ml-[1px] ${
                          st.isDone ? 'bg-emerald-500' : 'bg-stone-200'
                        }`}
                      />
                    )}

                    {/* Step Icon Badge */}
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 z-10 transition-colors shadow-2xs ${
                        st.isCurrent
                          ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                          : st.isDone
                          ? 'bg-emerald-500 text-white'
                          : 'bg-stone-100 text-stone-400 border border-stone-200'
                      }`}
                    >
                      {st.isDone ? <CheckCircle2 className="w-4 h-4" /> : st.step}
                    </div>

                    {/* Step Text Info */}
                    <div className="flex-1 pb-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <h5 className={`text-xs font-bold ${st.isCurrent ? 'text-forest-950 text-sm font-black' : 'text-stone-800'}`}>
                          {st.title}
                        </h5>
                        <span className="text-[10px] text-stone-400 shrink-0 font-medium">
                          {st.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed">
                        {st.desc}
                      </p>
                      <span className="inline-block mt-1 text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60">
                        📍 {st.location}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Address & Customer Support */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-white border border-stone-200 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-forest-900">
                <Home className="w-3.5 h-3.5 text-gold-600" />
                <span>{language === 'ta' ? 'டெலிவரி முகவரி' : 'Delivery Destination'}</span>
              </div>
              <p className="text-stone-700 text-xs font-semibold">{order.customerName}</p>
              <p className="text-stone-600 text-[11px] leading-relaxed">{order.shippingAddress}</p>
              <p className="text-stone-500 text-[10px]">{language === 'ta' ? 'தொலைபேசி' : 'Phone'}: {order.customerPhone}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-stone-200 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 font-bold text-forest-900">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{language === 'ta' ? 'ஆலை உதவி மையம்' : 'Mill Delivery Desk'}</span>
                </div>
                <p className="text-stone-500 text-[11px] mt-1">
                  {language === 'ta' ? 'டெலிவரி பற்றிய உடனடி விபரங்களுக்கு தொடர்புகொள்ளவும்:' : 'Have delivery questions? Mill desk is open 9 AM - 7:30 PM:'}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <a
                  href="tel:+919876543210"
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs text-center flex items-center justify-center gap-1 transition-colors"
                >
                  <Phone className="w-3 h-3 text-forest-900" />
                  <span>Call Mill</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs text-center flex items-center justify-center gap-1 transition-colors shadow-2xs"
                >
                  <MessageCircle className="w-3 h-3" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Items Summary in this Order */}
          <div className="p-4 rounded-2xl bg-white border border-stone-200 text-xs space-y-2">
            <span className="font-bold text-forest-950 block pb-1 border-b border-stone-100">
              {language === 'ta' ? 'ஆர்டர் செய்யப்பட்ட பொருட்கள்' : 'Items in Transit'}:
            </span>
            <div className="space-y-1">
              {order.items.map((it, idx) => (
                <div key={idx} className="flex justify-between text-stone-700 text-xs">
                  <span>{it.productName} ({it.packSize}) × {it.quantity}</span>
                  <span className="font-bold text-forest-950 font-serif">₹{it.subtotal}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-stone-100 flex justify-between font-bold text-forest-950">
              <span>{language === 'ta' ? 'மொத்தம்' : 'Total Amount'}:</span>
              <span className="font-serif text-sm">₹{order.totalAmount}</span>
            </div>
          </div>

        </div>

        {/* Footer Close CTA */}
        <div className="p-4 bg-white border-t border-stone-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-forest-950 hover:bg-forest-900 text-gold-300 font-bold text-xs transition-all shadow-sm cursor-pointer"
          >
            {language === 'ta' ? 'சரி, மூடு' : 'Done / Close'}
          </button>
        </div>

      </div>
    </div>
  );
};
