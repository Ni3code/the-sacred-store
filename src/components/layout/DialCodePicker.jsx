import { markets } from "../../data/markets";
import { OptionPicker } from "../../design-system/OptionPicker";

const countries = markets.map(market => ({ label: market.country, value: market }));

export function DialCodePicker({ value, onChange }) {
  return <OptionPicker className="account-dial" options={countries} value={value} onChange={onChange}
    label={`WhatsApp country code, ${value.dial} ${value.country}`} listLabel="Country calling codes"
    renderValue={({ value }) => <><span aria-hidden="true">{value.flag}</span>{value.dial}</>}
    renderOption={({ value }) => <>
      <span aria-hidden="true">{value.flag}</span>
      <span className="account-dial__code">{value.dial}</span>
      <span>{value.country}</span>
    </>}/>
}
