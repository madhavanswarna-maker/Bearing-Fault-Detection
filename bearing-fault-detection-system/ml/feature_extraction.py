import numpy as np
from scipy.stats import kurtosis


def extract_features(signal):

    signal = np.asarray(signal, dtype=float)

    mean_value = np.mean(signal)

    std_value = np.std(signal)

    rms_value = np.sqrt(np.mean(signal ** 2))

    absolute_max = np.max(np.abs(signal))

    peak_to_peak = np.ptp(signal)

    kurtosis_value = kurtosis(signal, fisher=False)

    return [
        mean_value,
        std_value,
        rms_value,
        absolute_max,
        peak_to_peak,
        kurtosis_value
    ]