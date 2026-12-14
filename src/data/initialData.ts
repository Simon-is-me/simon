import { VehicleType } from '../types';

export const VEHICLE_OPTIONS: Array<{
  id: VehicleType;
  nameEn: string;
  nameNe: string;
  descNe: string;
  descEn: string;
  baseFare: number;
  maxPassengers: number;
  icon: string;
}> = [
  {
    id: 'auto',
    nameEn: 'Auto Rickshaw',
    nameNe: 'अटो रिक्सा',
    descNe: '१–३ यात्रु • छिटो र सहज',
    descEn: '1–3 passengers • Fast & easy',
    baseFare: 250,
    maxPassengers: 3,
    icon: 'electric_rickshaw',
  },
  {
    id: 'jeep',
    nameEn: 'Jeep',
    nameNe: 'जीप',
    descNe: '४–८ यात्रु • पहाडी बाटोको लागि',
    descEn: '4–8 passengers • For hill roads',
    baseFare: 450,
    maxPassengers: 8,
    icon: 'directions_car',
  },
  {
    id: 'other',
    nameEn: 'Other',
    nameNe: 'अन्य',
    descNe: 'सामान वा विशेष सवारी',
    descEn: 'Goods or special transport',
    baseFare: 300,
    maxPassengers: 8,
    icon: 'local_shipping',
  },
];

export const VILLAGE_STOPS: string[] = [
  'Chautara Bazar Chowk • चौतारा बजार चोक',
  'District Hospital Gate • जिल्ला अस्पताल गेट',
  'Melamchi Bus Park • मेलम्ची बसपार्क',
  'Bhanu Chowk • भानु चोक',
  'Rampur Health Post • रामपुर स्वास्थ्य चौकी',
  'Simalchaur Bus Park • सिमलचौर बसपार्क',
  'Deurali Bazaar • देउराली बजार',
];
