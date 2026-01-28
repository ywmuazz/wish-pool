// src/app/page.tsx
'use client';
import { useState, useEffect } from 'react';
import { useAnchorWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Program, AnchorProvider, web3, BN } from '@coral-xyz/anchor';
import { PublicKey } from '@solana/web3.js';
import  idl  from '../idl/wish_pool.json'; // 路径根据你实际存放位置修改
import { Buffer } from 'buffer';

const programID = new PublicKey("3csi5wPU4UsRnzu6P2zvpxj9aVymtpZd94qhji3h5pDJ");

export default function Home() {
  const { connection } = useConnection();
  const wallet = useAnchorWallet();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // 初始化 Buffer (Next.js/Webpack 5 必需)
  useEffect(() => { window.Buffer = Buffer; }, []);

  const getProgram = () => {
    // 必须确保 wallet 存在且有 publicKey
     if (!wallet) return null;

    // 1. 构建 Provider
    const provider = new AnchorProvider(
        connection, 
        wallet as any, 
        AnchorProvider.defaultOptions()
    );

    // 2. 这里的顺序是：IDL, ProgramID, Provider
    // 这种写法在 0.29.0 是最稳的，完全不需要 IDL 里有 metadata 或 address
    const programID = new PublicKey("3csi5wPU4UsRnzu6P2zvpxj9aVymtpZd94qhji3h5pDJ");
    
    return new Program(idl as any, programID, provider);
  };
// 1. 初始化池子 (仅需全网运行一次)
  const initializePool = async () => {
    const program = getProgram();
    if (!program || !wallet) return;
  
    try {
      const [poolPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from("pool")],
        program.programId
      );
  
      await program.methods
        .initialize()
        .accounts({
          pool: poolPDA,
          admin: wallet.publicKey,
          systemProgram: web3.SystemProgram.programId,
        } as any)
        .rpc();
  
      alert("许愿池初始化成功！");
    } catch (e: any) {
      console.error(e);
      alert("初始化失败，可能已经初始化过了。");
    }
  };
  
  // 2. 许愿逻辑 (修正了 PDA 计算和错误处理)
  const makeWish = async () => {
    const program = getProgram();
    if (!program || !wallet || !message) return;
    setLoading(true);
  
    try {
      const [poolPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from("pool")],
        program.programId
      );
  
      // 获取池子数据 (看 totalWishes)
      const poolAccount: any = await program.account.pool.fetch(poolPDA);
      
      // 计算当前愿望的 PDA
      // 对应合约: seeds = [b"wish", pool.key().as_ref(), &[pool.total_wishes as u8]]
      const [wishPDA] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("wish"), 
          poolPDA.toBuffer(), 
          Buffer.from([poolAccount.totalWishes]) // 对应合约中的 u8
        ],
        program.programId
      );
  
      await program.methods
        .makeWish(message)
        .accounts({
          pool: poolPDA,
          wish: wishPDA,
          user: wallet.publicKey,
          systemProgram: web3.SystemProgram.programId,
        } as any)
        .rpc();
  
      alert("许愿成功！");
      setMessage("");
    } catch (e: any) {
      console.error(e);
      // 如果报错找不到账号，说明没初始化
      if (e.message.includes("Account does not exist")) {
          alert("错误：许愿池尚未初始化！请先点击初始化按钮。");
      } else {
          alert("许愿失败，请查看控制台");
      }
    } finally {
      setLoading(false);
    }
  };

	return (
	  <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white p-4">
	    {/* 背景装饰：大字标题 */}
	    <div className="absolute top-10 text-blue-100 text-7xl md:text-9xl font-black opacity-30 select-none pointer-events-none">
	      WISH POOL
	    </div>

	    <div className="z-10 w-full max-w-md bg-white/80 backdrop-blur-md p-8 rounded-[2rem] shadow-2xl border border-blue-50">
	      {/* 顶部标题区 */}
	      <div className="flex flex-col items-center mb-8">
	        <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center mb-4 shadow-xl shadow-blue-200 animate-pulse">
	          <span className="text-4xl">✨</span>
	        </div>
	        <h1 className="text-3xl font-black text-gray-800 tracking-tight">
	          去中心化许愿池
	        </h1>
	        <p className="text-gray-400 text-sm mt-2">愿望将永远存储在 Solana 链上，不可抹除</p>
	      </div>

	      {/* 钱包连接按钮 */}
	      <div className="flex justify-center mb-8">
	        <WalletMultiButton />
	      </div>

	      <div className="space-y-6">
	        {/* 愿望输入框 */}
	        <div className="relative group">
	          <textarea
	            rows={4}
	            className="w-full border-2 border-blue-50 rounded-2xl p-4 text-gray-700 placeholder-gray-300 focus:outline-none focus:border-blue-400 transition-all resize-none bg-blue-50/30 group-hover:bg-white"
	            placeholder="闭上眼睛，写下你的期许..."
	            value={message}
	            onChange={(e) => setMessage(e.target.value)}
	          />
	          <div className="absolute bottom-3 right-4 text-xs text-gray-300 font-mono">
	            {message.length} / 500
	          </div>
	        </div>

	        {/* 交互按钮 */}
	        <button
	          onClick={makeWish}
	          disabled={loading || !wallet || !message}
	          className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all transform active:scale-95 ${
	            loading || !wallet || !message
	              ? "bg-gray-300 cursor-not-allowed text-gray-500"
	              : "bg-blue-600 hover:bg-blue-700 shadow-blue-200 hover:shadow-blue-300"
	          }`}
	        >
	          {loading ? (
	            <span className="flex items-center justify-center">
	              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" viewBox="0 0 24 24">
	                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
	                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
	              </svg>
	              正在与星空通信...
	            </span>
	          ) : (
	            "投下硬币，启动愿望"
	          )}
	        </button>

	        {/* 底部功能区 */}
	        <div className="pt-6 border-t border-gray-100 flex justify-between items-center">
	          <div className="flex items-center gap-1.5">
	            <div className="w-2 h-2 bg-green-400 rounded-full animate-ping"></div>
	            <span className="text-[10px] text-gray-400 uppercase tracking-widest">Devnet Online</span>
	          </div>
	          
	          <button
	            onClick={initializePool}
	            className="text-[10px] text-gray-300 hover:text-blue-500 hover:underline transition-all uppercase tracking-widest"
	          >
	            管理员：初始化池子
	          </button>
	        </div>
	      </div>
	    </div>

	    {/* 脚注 */}
	    <footer className="mt-8 text-gray-300 text-[10px] uppercase tracking-[0.2em] font-light">
	      Built with Solana · Anchor · Next.js
	    </footer>
	  </main>
	);
}
