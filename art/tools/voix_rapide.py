"""Accélère OmniVoice sans changer ce qu'il calcule.

À chaque pas, la bibliothèque passe au modèle le lot avec consigne et le lot sans consigne à la même longueur, et note
toutes les positions. Le second n'a besoin que de la partie à dire, et seules ces positions servent.
"""
import torch


class _Notes:
    """Se lit comme le tableau d'origine [2·lot, codes, positions, vocabulaire], mais ne contient que la partie à dire."""

    def __init__(self, x):
        self.x = x

    @property
    def logits(self):  # surtout pas un attribut : la boucle de références garderait des gigaoctets en mémoire
        return self

    def to(self, *_a, **_k):
        return self

    def __getitem__(self, ou):
        i, _, p, _ = ou
        return self.x[i, :, :p.stop - (p.start or 0)].float()


def rapide(m):
    lent = m.forward

    def forward(input_ids=None, audio_mask=None, labels=None, attention_mask=None, **k):
        if labels is not None or attention_mask is None or attention_mask.dim() != 4 or attention_mask.dtype != torch.bool or input_ids.shape[0] % 2:
            return lent(input_ids=input_ids, audio_mask=audio_mask, labels=labels, attention_mask=attention_mask, **k)
        B = input_ids.shape[0] // 2
        n = attention_mask[:, 0, 0].sum(-1)
        c, u = n[:B], n[B:]
        U = int(u.max())
        avec = m.llm(inputs_embeds=m._prepare_embed_inputs(input_ids[:B], audio_mask[:B]), attention_mask=attention_mask[:B], return_dict=True, use_cache=False)[0]
        sans = m.llm(inputs_embeds=m._prepare_embed_inputs(input_ids[B:, :, :U], audio_mask[B:, :U]), attention_mask=attention_mask[B:, :, :U, :U], return_dict=True, use_cache=False)[0]
        ou = ((c - u)[:, None] + torch.arange(U, device=n.device)[None]).clamp(max=avec.shape[1] - 1)
        avec = avec.gather(1, ou[..., None].expand(-1, -1, avec.shape[-1]))
        x = m.audio_heads(torch.cat([avec, sans]))
        return _Notes(x.view(2 * B, U, m.config.num_audio_codebook, m.config.audio_vocab_size).permute(0, 2, 1, 3))

    m.forward = forward
    return m
