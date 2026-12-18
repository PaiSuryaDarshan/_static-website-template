Lab.presets.deepSpiralBowl = (target, options = {}) => Lab.bowl(target, {
  cells: [
  [
    'Two molecules react. In one, you can point to the atom where it happens. In the other, many atoms look equally likely. How would you measure the difference?',
    'Add an electron to a molecule. Does the change spread over many atoms, or land mostly on one? It is like wealth: shared by everyone, or held by one person.',
    'Compare every atom with every other atom. If all the gaps are small, the shares are even. If some gaps are large, a few atoms dominate.',
    'What if two orbitals have exactly the same energy, as in benzene? Should your answer depend on which one you pick?',
  ],
  [
    'A Fukui function gives one value for each atom. Long lists are hard to compare between molecules. We want one number that says how focused the list is.',
    String.raw`The condensed Fukui function is each atom's share of the change: $$f_k^+=q_k(N)-q_k(N+1)$$ The Gini coefficient turns the shares of \(n\) atoms into one number: $$G=\frac{\sum_i\sum_j|f_i-f_j|}{2(n-1)\sum_k f_k}$$`,
    String.raw`Take four atoms with shares 0.6, 0.2, 0.1 and 0.1. The six gaps add up to 1.6: $$G=\frac{2\times1.6}{2(4-1)\times1}\approx0.53$$`,
    String.raw`In a simple Hückel picture of benzene, either HOMO alone gives \(G=0.4\) over the carbons. The average of the two gives \(G=0\). Only the average respects the symmetry.`,
  ],
  [
    'Choose a question where one number would help. For example: in a family of molecules, which ones have one clear reactive site?',
    String.raw`Take a molecule you have not seen before. Guess if \(G\) is high or low. Then calculate it and explain any surprise.`,
    String.raw`Run the full workflow: charges for \(N\) and \(N+1\) electrons, then each \(f_k^+\), then \(G\). Compare the result with known reactive sites.`,
    String.raw`Try to break it. Test degenerate orbitals, negative shares and different charge methods. Write down when you would trust \(G\).`,
  ],
],
  core: {
    title: 'Core, the optimum',
    text: 'Is the reactivity of this molecule focused on a few atoms, or spread over many? At the lowest point, you can answer this for yourself.',
  },
  ...options,
});
Lab.bowl.deepSpiralBowl = Lab.presets.deepSpiralBowl;
