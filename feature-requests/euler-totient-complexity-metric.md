# New metrics

Area: Frequency Comparison

- supercede current complexity calculation with this new one:
Complexity = euler totient of all lowest common multiple of all numbers in the chord
1. Obtain LCM
2. Factor LCM into primes
3. For each prime factor, mutliply LCM by (p-1)/p
4. Ensure somehow that the output is an int.
