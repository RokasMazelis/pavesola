import React, {useEffect} from 'react';
import {Box, Slider, TextField, Typography} from '@mui/material';

interface LengthConfiguratorProps {
    min: number,
    max: number,
    interval?: number,
    selected: number,
    upperText?: string,
    onChange?: (value: number) => void,
    individualRequestRanges?: any,
    allowedValues?: number[]
}

const LengthConfigurator: React.FC<LengthConfiguratorProps> = ({
                                                                   min,
                                                                   max,
                                                                   selected,
                                                                   interval = 50,
                                                                   upperText = 'upperText',
                                                                   onChange,
                                                                   individualRequestRanges,
                                                                   allowedValues
                                                               }) => {
    const [value, setValue] = React.useState<number>(selected);
    const [individualRequest, setIndividualRequest] = React.useState<boolean>(false);

    // Handler for slider changes
    const handleSliderChange = (event: Event, newValue: number | number[]) => {
        const newVal = Array.isArray(newValue) ? newValue[0] : newValue;
        setValue(newVal);
        if (onChange) {
            onChange(newVal);
        }
    };

    // Handler for input changes (if needed in future)
    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = Number(event.target.value);
        // Only update state if the value is within range and is a valid step interval
        if (
            !isNaN(newValue) &&
            newValue >= min &&
            newValue <= max &&
            (
                allowedValues?.length
                    ? allowedValues.includes(newValue)
                    : (newValue - min) % interval === 0
            )
        ) {
            setValue(newValue);
            onChange?.(newValue);
        }

    };
    useEffect(() => {
        if (selected !== value) {
            setValue(selected);
        }
        // console.log({"sliderval": value, "selected": selected })
    }, [selected])

    useEffect(() => {
        console.log(individualRequestRanges, value)
        if (value < individualRequestRanges?.min || value > individualRequestRanges?.max) {
            setIndividualRequest(true);
        }
        if (value > individualRequestRanges?.min && value < individualRequestRanges?.max) {
            setIndividualRequest(false);
        }
        // console.log({"sliderval": value, "selected": selected })
    }, [value])


    return (
        <Box sx={{width: 300, margin: 'auto', padding: 2}}>
            <Typography id="length-slider" gutterBottom>
                {upperText}
            </Typography>

            {/* Min/max labels aligned exactly with the slider */}
            <Box sx={{display: 'flex', flexDirection: 'column', flexGrow: 1}}>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        mb: 1,
                        color: 'lightgray',
                        ml: 0.5,
                        mr: 12, // approximate width of the TextField + gap
                    }}
                >
                    <Typography variant="caption">{min}</Typography>
                    <Typography variant="caption">{max}</Typography>
                </Box>

                <Box sx={{display: 'flex', alignItems: 'center', gap: 2}}>
                    <Slider
                        value={value}
                        aria-labelledby="length-slider"
                        min={allowedValues?.length ? Math.min(...allowedValues!) : min}
                        max={allowedValues?.length ? Math.max(...allowedValues!): max}
                        step={allowedValues?.length ? null: interval}
                        marks={allowedValues?.length ? allowedValues!.map(v => ({ value: v })): undefined}
                        valueLabelDisplay="auto"
                        onChange={handleSliderChange}
                        sx={{ color: 'var(--theme-primary)', flexGrow: 1 }}
                    />

                    <TextField
                        type="number"
                        value={value}
                        onChange={handleInputChange}
                        inputProps={{
                            step: allowedValues?.length ? undefined : interval,
                            min: allowedValues?.length ? Math.min(...allowedValues) : min,
                            max: allowedValues?.length ? Math.max(...allowedValues) : max,
                        }}

                        size="small"
                        sx={{width: 120}}
                    />
                </Box>
            </Box>
            {individualRequest && (
                <Box sx={{display: 'flex', flexDirection: 'column', flexGrow: 1}}>
                    <Typography variant={"subtitle2"}>Panašu, kad pasirinkote nestandartinius stoginės matmenis – puikus
                        pasirinkimas!</Typography>
                    <Typography variant={"caption"}>Esame kūrę įvairiausių dydžių pergolas, tad Jūsų pasirinkimas mums
                        tik dar viena įdomi užduotis.
                        Kad konstrukcija tikrai atitiktų jūsų lūkesčius ir būtų saugi– prieš užsakymą norėtume su Jumis
                        pasikalbėti ir išsiaiškinti kelias svarbias detales.
                        Suvestinės dalyje, spauskite mygtuką “susisiekti” ir greitai susisieksime!
                    </Typography>
                </Box>
            )}

        </Box>);
};

export default LengthConfigurator;
