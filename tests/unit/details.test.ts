import { describe, expect, it } from 'vitest';
import { parseDetails } from '../../src/oracle/details';

const parse = (text: string, asked?: Parameters<typeof parseDetails>[2]) => parseDetails(text, '2026-12-24', asked);

describe('birth details typed in the chat', () => {
  it('reads everything at once', () => {
    expect(parse('Asha, 12 May 1996, 3:30 pm, Patna')).toEqual({ name: 'Asha', date: '1996-05-12', time: '15:30', place: 'Patna' });
    expect(parse('I was born on 5th June 1990 at 11:20 pm in Lucknow. When will I get married?'))
      .toEqual({ date: '1990-06-05', time: '23:20', place: 'Lucknow' });
    expect(parse('मेरा जन्म 12 मई 1996 को सुबह 5 बजे पटना में हुआ था, शादी कब होगी?'))
      .toEqual({ date: '1996-05-12', time: '05:00', place: 'पटना' });
    expect(parse('dob 12-05-96 time 17:45 place Gaya')).toEqual({ date: '1996-05-12', time: '17:45', place: 'Gaya' });
    expect(parse('१२/०५/१९९६ Jaipur')).toEqual({ date: '1996-05-12', place: 'Jaipur' });
  });

  it('asks for morning or evening when the hour alone is unclear', () => {
    expect(parse('3:30', 'time')).toEqual({ time: '03:30', halfUnknown: true });
    expect(parse('5', 'time')).toEqual({ time: '05:00', halfUnknown: true });
    expect(parse('रात 2 बजे', 'time')).toEqual({ time: '02:00' });
    expect(parse('shaam 6 baje', 'time')).toEqual({ time: '18:00' });
    expect(parse('दोपहर 1:15', 'time')).toEqual({ time: '13:15' });
    expect(parse('सुबह', 'half')).toEqual({ time: 'am' });
    expect(parse('pm', 'half')).toEqual({ time: 'pm' });
  });

  it('notes unknown or rough times and reads single answers', () => {
    expect(parse('pata nahi', 'time')).toEqual({ timeUnknown: true });
    expect(parse('around 6 am', 'time')).toEqual({ timeApprox: true, time: '06:00' });
    expect(parse('I was born in Ranchi', 'place').place).toBe('Ranchi');
    expect(parse('पटना में', 'place').place).toBe('पटना');
    expect(parse('31 February 1990', 'date')).toEqual({});
    expect(parse('1 Jan 2030', 'date')).toEqual({});
  });

  it('leaves an ordinary question alone', () => {
    expect(parse('meri shaadi kab hogi?')).toEqual({});
    expect(parse('Will I get a job in Canada in 2027?')).toEqual({});
    expect(parse('पता नहीं मेरा अच्छा समय कब आएगा')).toEqual({});
    expect(parse('pata nahi mera time kab aayega')).toEqual({});
    expect(parse('Not sure if this is a good time to change jobs. Tell me about it.')).toEqual({});
  });

  it('reads the time with its own am or pm, and the words beside it', () => {
    expect(parse('05:30 PM', 'time').time).toBe('17:30');
    expect(parse('09:00 शाम', 'time').time).toBe('21:00');
    expect(parse('05:30', 'time')).toEqual({ time: '05:30' });
    expect(parse('Good morning! I was born on 12 May 1996 at 9 pm in Patna').time).toBe('21:00');
    expect(parse('12 May 1996, 9:30 pm Patna. Is tomorrow morning good for my exam?').time).toBe('21:30');
    expect(parse('5 pm tell me about my career', 'time')).toEqual({ time: '17:00' });
    expect(parse('I am not sure about the exact time, around 5 pm', 'time')).toEqual({ time: '17:00', timeApprox: true });
    expect(parse('12 May 1996, Patna, time pata nahi').timeUnknown).toBe(true);
    expect(parse('मुझे अपना जन्म समय पता नहीं').timeUnknown).toBe(true);
  });

  it('takes the birth date, town and name from among the other words', () => {
    expect(parse('I was born on 12 May 1996 and joined my job on 3/6/2024').date).toBe('1996-05-12');
    expect(parse('born at 15:30 12 05 1996').date).toBe('1996-05-12');
    for (const label of ['DOB', 'Hello,', 'Date of birth', 'जन्म']) {
      expect(parse(`${label} 12/05/1996, 5:30 pm, Patna`)).toEqual({ date: '1996-05-12', time: '17:30', place: 'Patna' });
    }
    expect(parse('Asha, 12 May 1996, 3:30 pm, Patna, Bihar')).toMatchObject({ name: 'Asha', place: 'Patna, Bihar' });
    expect(parse('born in Delhi on 12/05/1996').place).toBe('Delhi');
    expect(parse('नाम: आशा, 12/05/1996').name).toBe('आशा');
    expect(parse('DOB-12-05-1996, TOB-17:45, POB- Gaya')).toEqual({ date: '1996-05-12', time: '17:45', place: 'Gaya' });
    expect(parse('Name - Rahul\nDOB - 3 June 1992\nTime - 4:15 pm\nPlace - Lucknow'))
      .toEqual({ name: 'Rahul', date: '1992-06-03', time: '16:15', place: 'Lucknow' });
    expect(parse('12 May 1996, 5:30 Amritsar')).toEqual({ date: '1996-05-12', time: '05:30', halfUnknown: true, place: 'Amritsar' });
    expect(parse('12 मई 1996, 5:30, शामली')).toEqual({ date: '1996-05-12', time: '05:30', halfUnknown: true, place: 'शामली' });
  });
});
