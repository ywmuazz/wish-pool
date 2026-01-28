use anchor_lang::prelude::*;

declare_id!("3csi5wPU4UsRnzu6P2zvpxj9aVymtpZd94qhji3h5pDJ"); // 部署后会生成

#[program]
pub mod wish_pool {
    use super::*;

    // 初始化许愿池
    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let pool = &mut ctx.accounts.pool;
        pool.admin = ctx.accounts.admin.key();
        pool.total_wishes = 0;
        Ok(())
    }

    // 许愿
    pub fn make_wish(ctx: Context<MakeWish>, message: String) -> Result<()> {
        // 记录愿望
        let wish = &mut ctx.accounts.wish;
        wish.user = ctx.accounts.user.key();
        wish.message = message;
        wish.timestamp = Clock::get()?.unix_timestamp;
        
        // 更新计数
        let pool = &mut ctx.accounts.pool;
        pool.total_wishes += 1;
        
        Ok(())
    }
}

// 账户结构
#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = admin,
        space = 8 + 32 + 8,
        seeds = [b"pool"],
        bump
    )]
    pub pool: Account<'info, Pool>,
    #[account(mut)]
    pub admin: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct MakeWish<'info> {
    #[account(mut, seeds = [b"pool"], bump)]
    pub pool: Account<'info, Pool>,
    #[account(
        init,
        payer = user,
        space = 8 + 32 + 500 + 8,  // 500字符的消息空间
        seeds = [b"wish", pool.key().as_ref(), &[pool.total_wishes as u8]],
        bump
    )]
    pub wish: Account<'info, Wish>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub system_program: Program<'info, System>,
}

// 数据账户
#[account]
pub struct Pool {
    pub admin: Pubkey,
    pub total_wishes: u64,
}

#[account]
pub struct Wish {
    pub user: Pubkey,
    pub message: String,
    pub timestamp: i64,
}
